<?php
declare(strict_types=1);
namespace Vtc;

use PDO;

final class Refus extends \RuntimeException
{
    /** @param array<string,mixed> $plus */
    public function __construct(string $motif, int $statut, public array $plus = [])
    {
        parent::__construct($motif, $statut);
    }
}

/** Comptes, codes à usage unique, progression personnelle. L'identité vient toujours de la session. */
final class Noyau
{
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sans 0, 1, I, L, O
    private const DUREE_CODE = 600;
    private const ESSAIS = 5;
    private const TAILLE_MAX = 2_000_000;
    private const LANGUES = ['fr', 'en', 'ja', 'it', 'ar', 'ur'];
    private PDO $db;
    private string $lang = 'fr';

    /** @return array<string,mixed> */
    public static function config(): array
    {
        $lieux = [getenv('VTC_CONFIG') ?: '', dirname(__DIR__, 2) . '/vtc-config.php', __DIR__ . '/config.php'];
        foreach ($lieux as $f) {
            if ($f !== '' && is_file($f)) {
                return require $f;
            }
        }
        throw new Refus('non_configure', 503);
    }

    /** @param array<string,mixed> $c */
    public function __construct(private array $c)
    {
        if (strlen((string) ($c['secret'] ?? '')) < 32) {
            throw new Refus('non_configure', 503);
        }
        $this->db = new PDO($c['dsn'], $c['utilisateur'] ?? null, $c['mot_de_passe'] ?? null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $this->tables();
    }

    private function tables(): void
    {
        $lite = $this->db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
        $id = $lite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED PRIMARY KEY AUTO_INCREMENT';
        $fin = $lite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
        $long = $lite ? 'TEXT' : 'MEDIUMTEXT';
        $this->db->exec("CREATE TABLE IF NOT EXISTS vtc_comptes (id $id, prenom VARCHAR(60) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE, tel VARCHAR(16), mdp VARCHAR(255) NOT NULL, confirme SMALLINT NOT NULL DEFAULT 0, tel_ok SMALLINT NOT NULL DEFAULT 0, version INT NOT NULL DEFAULT 1, cree INT NOT NULL)$fin");
        $this->db->exec("CREATE TABLE IF NOT EXISTS vtc_codes (id $id, compte INT NOT NULL, but VARCHAR(20) NOT NULL, canal VARCHAR(5) NOT NULL, empreinte CHAR(64) NOT NULL, expire INT NOT NULL, essais INT NOT NULL DEFAULT 0)$fin");
        $this->db->exec("CREATE TABLE IF NOT EXISTS vtc_essais (id $id, cle CHAR(64) NOT NULL, quand INT NOT NULL)$fin");
        $this->db->exec("CREATE TABLE IF NOT EXISTS vtc_progression (compte INT PRIMARY KEY, donnees $long NOT NULL, maj INT NOT NULL)$fin");
    }

    public function repondre(string $methode, string $route): void
    {
        $this->session();
        $corps = [];
        if ($methode !== 'GET') {
            // Une page d'un autre site ne peut pas envoyer cet en-tête : il bloque les requêtes forgées.
            if (($_SERVER['HTTP_X_VTC'] ?? '') !== '1') {
                throw new Refus('requete_refusee', 403);
            }
            $brut = (string) file_get_contents('php://input', false, null, 0, self::TAILLE_MAX + 1);
            if (strlen($brut) > self::TAILLE_MAX) {
                throw new Refus('trop_grand', 413);
            }
            $corps = $brut === '' ? [] : json_decode($brut, true);
            if (!is_array($corps)) {
                throw new Refus('requete_refusee', 400);
            }
        }
        $this->lang = in_array($corps['lang'] ?? '', self::LANGUES, true) ? $corps['lang'] : 'fr';
        $r = match ("$methode $route") {
            'GET etat' => ['ok' => true, 'sms' => $this->smsActif(), 'contact' => ($this->c['mail_contact'] ?? '') !== '', 'moi' => $this->moi(false)],
            'POST inscription' => $this->inscription($corps),
            'POST connexion' => $this->connexion($corps),
            'POST envoyer' => $this->envoyer($corps),
            'POST code' => $this->code($corps),
            'POST oubli' => $this->oubli($corps),
            'POST reinitialiser' => $this->reinitialiser($corps),
            'POST deconnexion' => $this->deconnexion(),
            'POST telephone' => $this->telephone($corps),
            'POST supprimer' => $this->supprimer($corps),
            'GET progression' => $this->lire(),
            'PUT progression' => $this->ecrire($corps),
            'GET admin/eleves' => $this->eleves(),
            'POST contact' => $this->contact($corps),
            default => throw new Refus('introuvable', 404),
        };
        echo json_encode($r, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    /* ---------- Session ---------- */
    private function session(): void
    {
        $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
        ini_set('session.use_strict_mode', '1');
        session_name('vtcsim');
        session_start(['cookie_httponly' => true, 'cookie_secure' => $https, 'cookie_samesite' => 'Strict', 'cookie_path' => '/']);
        if (($_SESSION['vu'] ?? time()) < time() - 7200) {
            $_SESSION = [];
        }
        $_SESSION['vu'] = time();
    }

    /** @return array<string,mixed>|null */
    private function compte(bool $exiger = true): ?array
    {
        $c = isset($_SESSION['uid']) ? $this->un('SELECT * FROM vtc_comptes WHERE id=?', [$_SESSION['uid']]) : null;
        if ($c !== null && (int) $c['version'] !== $_SESSION['version']) {
            $c = null; // mot de passe changé ailleurs : les anciennes sessions s'arrêtent
        }
        if ($c === null && $exiger) {
            throw new Refus('non_connecte', 401);
        }
        return $c;
    }

    /** @return array<string,mixed>|null */
    private function moi(bool $exiger = true): ?array
    {
        $c = $this->compte($exiger);
        return $c === null ? null : ['prenom' => $c['prenom'], 'email' => $c['email'], 'tel' => $this->cacheTel($c), 'admin' => $this->estAdmin($c)];
    }

    /** @param array<string,mixed> $c */
    private function estAdmin(array $c): bool
    {
        return (int) $c['confirme'] === 1 && in_array($c['email'], array_map('strtolower', $this->c['admins'] ?? []), true);
    }

    /* ---------- Inscription, connexion, mot de passe ---------- */
    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function inscription(array $q): array
    {
        $prenom = trim($this->texte($q, 'prenom', 60));
        $email = $this->email($q);
        $mdp = $this->motDePasse($q);
        $tel = $this->tel($q);
        if ($prenom === '') {
            throw new Refus('prenom', 422);
        }
        $this->limite('inscription', '', 10, 3600);
        $hache = password_hash($mdp, PASSWORD_DEFAULT);
        $c = $this->un('SELECT * FROM vtc_comptes WHERE email=?', [$email]);
        if ($c === null) {
            $this->faire('INSERT INTO vtc_comptes (prenom,email,tel,mdp,cree) VALUES (?,?,?,?,?)', [$prenom, $email, $tel, $hache, time()]);
            $c = $this->un('SELECT * FROM vtc_comptes WHERE email=?', [$email]);
        } elseif ((int) $c['confirme'] === 0) {
            $this->faire('UPDATE vtc_comptes SET prenom=?, tel=?, mdp=?, version=version+1 WHERE id=?', [$prenom, $tel, $hache, $c['id']]);
        } else {
            // Même réponse que pour une nouvelle adresse : le site ne révèle pas qui est inscrit.
            $this->attente(0, 'inscription');
            $this->apres(fn () => $this->mail($email, Textes::sujet('deja', $this->lang), Textes::corps('deja', $this->lang)));
            return $this->etape($email);
        }
        // L'adresse doit être confirmée : le premier code part toujours par e-mail.
        $this->attente((int) $c['id'], 'inscription');
        $this->apres(fn () => $this->emettre($c, 'inscription', 'mail'));
        return $this->etape($email);
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function connexion(array $q): array
    {
        $email = $this->email($q);
        $this->limite('connexion', $email, 10, 900);
        $c = $this->un('SELECT * FROM vtc_comptes WHERE email=?', [$email]);
        $bon = password_verify((string) ($q['mdp'] ?? ''), $c['mdp'] ?? self::leurre());
        if ($c === null || !$bon) {
            throw new Refus('identifiants', 401);
        }
        $but = (int) $c['confirme'] === 1 ? 'connexion' : 'inscription';
        $this->attente((int) $c['id'], $but);
        $sms = $but === 'connexion' && $this->smsActif() && (int) $c['tel_ok'] === 1;
        return ['etape' => 'canal', 'mail' => $this->cacheMail($email), 'tel' => $sms ? $this->cacheTel($c) : null];
    }

    /** Envoi du code par le moyen choisi, pour la demande en attente. @param array<string,mixed> $q @return array<string,mixed> */
    private function envoyer(array $q): array
    {
        $a = $this->enAttente();
        $canal = ($q['canal'] ?? '') === 'sms' ? 'sms' : 'mail';
        if (time() - ($_SESSION['envoi'] ?? 0) < 45) {
            throw new Refus('patientez', 429);
        }
        $_SESSION['envoi'] = time();
        $c = $this->un('SELECT * FROM vtc_comptes WHERE id=?', [$a['uid']]);
        if ($a['but'] === 'connexion') { // le mot de passe est déjà vérifié : on peut signaler un échec d'envoi
            if ($c === null || !$this->emettre($c, 'connexion', $canal)) {
                unset($_SESSION['envoi']);
                throw new Refus('envoi', 502);
            }
        } elseif ($c !== null) {
            $this->apres(fn () => $this->emettre($c, $a['but'], $a['but'] === 'inscription' ? 'mail' : $canal));
        }
        return ['etape' => 'code'];
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function oubli(array $q): array
    {
        $email = $this->email($q);
        $canal = ($q['canal'] ?? '') === 'sms' ? 'sms' : 'mail';
        $this->limite('oubli', $email, 5, 3600);
        $c = $this->un('SELECT * FROM vtc_comptes WHERE email=? AND confirme=1', [$email]);
        $this->attente($c === null ? 0 : (int) $c['id'], 'oubli');
        $_SESSION['envoi'] = time();
        if ($c !== null) {
            $this->apres(fn () => $this->emettre($c, 'oubli', $canal));
        }
        return ['etape' => 'code']; // identique, que l'adresse soit inscrite ou non
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function code(array $q): array
    {
        $a = $this->enAttente();
        if ($a['but'] === 'oubli') {
            throw new Refus('requete_refusee', 400);
        }
        $this->verifier($a, $q);
        if ($a['but'] === 'telephone') {
            $this->faire('UPDATE vtc_comptes SET tel=?, tel_ok=1 WHERE id=?', [$a['tel'], $a['uid']]);
        } else {
            $this->faire('UPDATE vtc_comptes SET confirme=1 WHERE id=?', [$a['uid']]);
        }
        $c = $this->un('SELECT * FROM vtc_comptes WHERE id=?', [$a['uid']]);
        session_regenerate_id(true);
        $_SESSION = ['vu' => time(), 'uid' => (int) $c['id'], 'version' => (int) $c['version']];
        return ['etape' => 'fini', 'moi' => $this->moi()];
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function reinitialiser(array $q): array
    {
        $a = $this->enAttente();
        if ($a['but'] !== 'oubli') {
            throw new Refus('requete_refusee', 400);
        }
        $mdp = $this->motDePasse($q); // contrôlé avant le code, pour ne pas le consommer inutilement
        $this->verifier($a, $q);
        $this->faire('UPDATE vtc_comptes SET mdp=?, version=version+1 WHERE id=?', [password_hash($mdp, PASSWORD_DEFAULT), $a['uid']]);
        session_regenerate_id(true);
        $_SESSION = ['vu' => time()];
        return ['etape' => 'connexion'];
    }

    /** @return array<string,mixed> */
    private function deconnexion(): array
    {
        $_SESSION = [];
        session_regenerate_id(true);
        return ['ok' => true];
    }

    /** Ajout ou changement du numéro : il n'est enregistré qu'après le code reçu par SMS. @param array<string,mixed> $q @return array<string,mixed> */
    private function telephone(array $q): array
    {
        $c = $this->compte();
        $tel = $this->tel($q);
        if ($tel === null) {
            $this->faire('UPDATE vtc_comptes SET tel=NULL, tel_ok=0 WHERE id=?', [$c['id']]);
            return ['ok' => true, 'moi' => $this->moi()];
        }
        if (!$this->smsActif()) {
            throw new Refus('sms_inactif', 409);
        }
        $_SESSION['attente'] = ['uid' => (int) $c['id'], 'but' => 'telephone', 'depuis' => time(), 'tel' => $tel];
        if (!$this->emettre(['tel' => $tel, 'tel_ok' => 1] + $c, 'telephone', 'sms')) {
            throw new Refus('envoi', 502);
        }
        return ['etape' => 'code'];
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function supprimer(array $q): array
    {
        $c = $this->compte();
        $this->limite('supprimer', (string) $c['id'], 5, 900);
        if (!password_verify((string) ($q['mdp'] ?? ''), $c['mdp'])) {
            throw new Refus('identifiants', 401);
        }
        foreach (['vtc_progression' => 'compte', 'vtc_codes' => 'compte', 'vtc_comptes' => 'id'] as $t => $col) {
            $this->faire("DELETE FROM $t WHERE $col=?", [$c['id']]);
        }
        return $this->deconnexion();
    }

    /* ---------- Données personnelles et administration ---------- */
    /** @return array<string,mixed> */
    private function lire(): array
    {
        $p = $this->un('SELECT donnees, maj FROM vtc_progression WHERE compte=?', [$this->compte()['id']]);
        return ['donnees' => $p === null ? null : json_decode($p['donnees'], true), 'maj' => $p === null ? null : (int) $p['maj']];
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function ecrire(array $q): array
    {
        $c = $this->compte();
        if (!is_array($q['donnees'] ?? null)) {
            throw new Refus('requete_refusee', 422);
        }
        $this->db->beginTransaction();
        $this->faire('DELETE FROM vtc_progression WHERE compte=?', [$c['id']]);
        $this->faire('INSERT INTO vtc_progression (compte,donnees,maj) VALUES (?,?,?)', [$c['id'], json_encode($q['donnees'], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), time()]);
        $this->db->commit();
        return ['ok' => true, 'maj' => time()];
    }

    /** Prénom et adresse seulement. Toute autre personne reçoit « introuvable ». @return array<string,mixed> */
    private function eleves(): array
    {
        $c = $this->compte();
        if (!$this->estAdmin($c)) {
            throw new Refus('introuvable', 404);
        }
        return ['eleves' => $this->db->query('SELECT prenom, email FROM vtc_comptes WHERE confirme=1 ORDER BY prenom, email')->fetchAll()];
    }

    /** @param array<string,mixed> $q @return array<string,mixed> */
    private function contact(array $q): array
    {
        $vers = (string) ($this->c['mail_contact'] ?? '');
        if ($vers === '') {
            throw new Refus('contact_inactif', 409);
        }
        $email = $this->email($q);
        $message = trim($this->texte($q, 'message', 4000));
        if (mb_strlen($message) < 10) {
            throw new Refus('message', 422);
        }
        $this->limite('contact', '', 5, 3600);
        if (!$this->mail($vers, 'VTC SIMULATOR : message de la page Contact', $this->texte($q, 'prenom', 60) . " <$email>\n\n$message", $email)) {
            throw new Refus('envoi', 502);
        }
        return ['ok' => true];
    }

    /* ---------- Codes à usage unique ---------- */
    private function attente(int $uid, string $but): void
    {
        session_regenerate_id(true);
        $_SESSION = ['vu' => time(), 'attente' => ['uid' => $uid, 'but' => $but, 'depuis' => time()]];
    }

    /** @return array<string,mixed> */
    private function enAttente(): array
    {
        $a = $_SESSION['attente'] ?? null;
        if ($a === null || $a['depuis'] < time() - 1800) {
            throw new Refus('expire', 410);
        }
        return $a;
    }

    /** @param array<string,mixed> $c */
    private function emettre(array $c, string $but, string $canal): bool
    {
        if ($canal === 'sms' && (!$this->smsActif() || (int) $c['tel_ok'] !== 1 || !$c['tel'])) {
            return false;
        }
        try {
            $this->limite('envoi', $c['id'] . $canal, $canal === 'sms' ? 5 : 8, 3600, false);
            if ($canal === 'sms') {
                $this->limite('sms_jour', 'tous', (int) ($this->c['sms_max_jour'] ?? 50), 86400, false);
            }
        } catch (Refus) {
            return false;
        }
        $code = '';
        do { // toujours des lettres et des chiffres
            $code = '';
            for ($i = 0; $i < 8; $i++) {
                $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
        } while (!preg_match('/\d/', $code) || !preg_match('/[A-Z]/', $code));
        $this->faire('DELETE FROM vtc_codes WHERE (compte=? AND but=?) OR expire<?', [$c['id'], $but, time()]);
        $this->faire('INSERT INTO vtc_codes (compte,but,canal,empreinte,expire) VALUES (?,?,?,?,?)', [$c['id'], $but, $canal, $this->empreinte((int) $c['id'], $but, $code), time() + self::DUREE_CODE]);
        $lisible = substr($code, 0, 4) . '-' . substr($code, 4);
        return $canal === 'sms'
            ? $this->sms($c['tel'], "VTC SIMULATOR : $lisible")
            : $this->mail($c['email'], Textes::sujet('code', $this->lang), str_replace('{code}', $lisible, Textes::corps('code', $this->lang)));
    }

    /** @param array<string,mixed> $a @param array<string,mixed> $q */
    private function verifier(array $a, array $q): void
    {
        $this->limite('code', '', 30, 900);
        $code = strtoupper((string) preg_replace('/[^0-9a-z]/i', '', $this->texte($q, 'code', 20)));
        $l = $this->un('SELECT * FROM vtc_codes WHERE compte=? AND but=? AND expire>=? AND essais<?', [$a['uid'], $a['but'], time(), self::ESSAIS]);
        // L'essai est compté avant la comparaison, en une seule requête : deux envois simultanés ne donnent pas d'essai gratuit.
        $compte = $l !== null && $this->faire('UPDATE vtc_codes SET essais=essais+1 WHERE id=? AND essais<?', [$l['id'], self::ESSAIS]) === 1;
        if (!$compte || !hash_equals($l['empreinte'], $this->empreinte($a['uid'], $a['but'], $code))) {
            throw new Refus('code', 401);
        }
        if ($this->faire('DELETE FROM vtc_codes WHERE id=?', [$l['id']]) !== 1) {
            throw new Refus('code', 401);
        }
    }

    private function empreinte(int $uid, string $but, string $code): string
    {
        return hash_hmac('sha256', "$uid|$but|$code", $this->c['secret']);
    }

    /* ---------- Envois ---------- */
    private function smsActif(): bool
    {
        return ($this->c['sms_cle'] ?? '') !== '' || isset($this->c['essai_envois']);
    }

    private function mail(string $vers, string $sujet, string $texte, ?string $repondre = null): bool
    {
        if (isset($this->c['essai_envois'])) {
            return $this->essai('mail', $vers, $texte);
        }
        $de = (string) $this->c['mail_de'];
        $t = ['From' => "VTC SIMULATOR <$de>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
        if ($repondre !== null) {
            $t['Reply-To'] = $repondre;
        }
        return mail($vers, mb_encode_mimeheader($sujet, 'UTF-8', 'B'), chunk_split(base64_encode($texte)), $t, '-f' . escapeshellarg($de));
    }

    private function sms(string $vers, string $texte): bool
    {
        if (isset($this->c['essai_envois'])) {
            return $this->essai('sms', $vers, $texte);
        }
        $h = curl_init('https://api.brevo.com/v3/transactionalSMS/send');
        curl_setopt_array($h, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => ['api-key: ' . $this->c['sms_cle'], 'content-type: application/json', 'accept: application/json'],
            CURLOPT_POSTFIELDS => json_encode(['sender' => $this->c['sms_nom'], 'recipient' => ltrim($vers, '+'), 'content' => $texte], JSON_THROW_ON_ERROR)]);
        curl_exec($h);
        return in_array(curl_getinfo($h, CURLINFO_RESPONSE_CODE), [200, 201], true);
    }

    /** Boîte d'envoi des tests : un fichier, jamais utilisé en ligne. */
    private function essai(string $canal, string $vers, string $texte): bool
    {
        return file_put_contents($this->c['essai_envois'], json_encode([$canal, $vers, $texte], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND) !== false;
    }

    /** Exécute l'envoi après la réponse : sa durée ne trahit pas l'existence d'un compte. */
    private function apres(callable $f): void
    {
        register_shutdown_function(function () use ($f): void {
            session_write_close();
            foreach (['litespeed_finish_request', 'fastcgi_finish_request'] as $fin) {
                if (function_exists($fin)) {
                    $fin();
                    break;
                }
            }
            try {
                $f();
            } catch (\Throwable $e) {
                error_log('vtc-api envoi ' . get_class($e));
            }
        });
    }

    /* ---------- Outils ---------- */
    private function limite(string $quoi, string $qui, int $max, int $duree, bool $parAdresse = true): void
    {
        // Deux compteurs : par adresse réseau et, s'il y en a un, par compte visé. Seules des empreintes sont gardées.
        $cles = $parAdresse ? ["$quoi|ip|" . ($_SERVER['REMOTE_ADDR'] ?? '') => $max * 3] : [];
        if ($qui !== '') {
            $cles["$quoi|qui|$qui"] = $max;
        } elseif ($parAdresse) {
            $cles = array_map(fn () => $max, $cles);
        }
        $this->faire('DELETE FROM vtc_essais WHERE quand<?', [time() - 86400]);
        foreach ($cles as $cle => $m) {
            $h = hash_hmac('sha256', $cle, $this->c['secret']);
            $n = (int) $this->un('SELECT COUNT(*) AS n FROM vtc_essais WHERE cle=? AND quand>?', [$h, time() - $duree])['n'];
            if ($n >= $m) {
                throw new Refus('trop_essais', 429);
            }
            $this->faire('INSERT INTO vtc_essais (cle,quand) VALUES (?,?)', [$h, time()]);
        }
    }

    /** @param array<string,mixed> $q */
    private function texte(array $q, string $k, int $max): string
    {
        $v = $q[$k] ?? '';
        if (!is_string($v) || mb_strlen($v) > $max) {
            throw new Refus('requete_refusee', 422);
        }
        return $k === 'message' ? $v : (string) preg_replace('/[\x00-\x1F\x7F<>]/u', '', $v);
    }

    /** @param array<string,mixed> $q */
    private function email(array $q): string
    {
        $e = strtolower(trim($this->texte($q, 'email', 190)));
        if (filter_var($e, FILTER_VALIDATE_EMAIL) === false) {
            throw new Refus('email', 422);
        }
        return $e;
    }

    /** @param array<string,mixed> $q */
    private function motDePasse(array $q): string
    {
        $m = $q['mdp'] ?? '';
        if (!is_string($m) || mb_strlen($m) < 12 || strlen($m) > 72) { // 72 octets : limite de bcrypt
            throw new Refus('mdp', 422);
        }
        return $m;
    }

    /** @param array<string,mixed> $q */
    private function tel(array $q): ?string
    {
        $t = (string) preg_replace('/[\s.\-()]/', '', $this->texte($q, 'tel', 30));
        if ($t === '') {
            return null;
        }
        $t = (string) preg_replace(['/^00/', '/^0(?=[1-9]\d{8}$)/'], ['+', '+33'], $t);
        if (!preg_match('/^\+[1-9]\d{7,14}$/', $t)) {
            throw new Refus('tel', 422);
        }
        return $t;
    }

    /** @return array<string,mixed> */
    private function etape(string $email): array
    {
        $_SESSION['envoi'] = time();
        return ['etape' => 'code', 'mail' => $this->cacheMail($email)];
    }

    private function cacheMail(string $e): string
    {
        [$a, $b] = explode('@', $e, 2);
        return mb_substr($a, 0, 1) . '•••@' . $b;
    }

    /** @param array<string,mixed> $c */
    private function cacheTel(array $c): ?string
    {
        return $c['tel'] && (int) $c['tel_ok'] === 1 ? '•• •• •• ' . substr($c['tel'], -2) : null;
    }

    private static function leurre(): string
    {
        static $h = null;
        return $h ??= password_hash('compte inexistant', PASSWORD_DEFAULT);
    }

    /** @param list<mixed> $v @return array<string,mixed>|null */
    private function un(string $sql, array $v): ?array
    {
        $s = $this->db->prepare($sql);
        $s->execute($v);
        $r = $s->fetch();
        $s->closeCursor();
        return $r === false ? null : $r;
    }

    /** @param list<mixed> $v */
    private function faire(string $sql, array $v): int
    {
        $s = $this->db->prepare($sql);
        $s->execute($v);
        return $s->rowCount();
    }
}

/** Messages envoyés, dans la langue choisie sur le site. */
final class Textes
{
    private const T = [
        'fr' => ['Votre code VTC SIMULATOR', "Votre code : {code}\n\nIl est valable 10 minutes et ne sert qu'une fois. Ne le donnez à personne.\nSi vous n'avez rien demandé, ignorez ce message.", 'Vous avez déjà un compte', "Une inscription a été demandée avec cette adresse, qui a déjà un compte.\nConnectez-vous, ou utilisez « Mot de passe oublié ? ».\nSi ce n'était pas vous, ignorez ce message."],
        'en' => ['Your VTC SIMULATOR code', "Your code: {code}\n\nIt is valid for 10 minutes and works once. Do not share it with anyone.\nIf you did not request it, ignore this message.", 'You already have an account', "Someone tried to sign up with this address, which already has an account.\nSign in, or use \"Forgot password?\".\nIf it was not you, ignore this message."],
        'ja' => ['VTC SIMULATOR 認証コード', "認証コード：{code}\n\n有効期限は10分で、1回のみ使用できます。誰にも教えないでください。\n心当たりがない場合は、このメールを無視してください。", 'アカウントは登録済みです', "このアドレスで登録の申し込みがありましたが、すでにアカウントがあります。\nログインするか、「パスワードをお忘れですか？」をご利用ください。\n心当たりがない場合は、このメールを無視してください。"],
        'it' => ['Il tuo codice VTC SIMULATOR', "Il tuo codice: {code}\n\nÈ valido 10 minuti e si usa una sola volta. Non comunicarlo a nessuno.\nSe non l'hai richiesto, ignora questo messaggio.", 'Hai già un account', "È stata richiesta una registrazione con questo indirizzo, che ha già un account.\nAccedi oppure usa « Password dimenticata? ».\nSe non eri tu, ignora questo messaggio."],
        'ar' => ['رمز VTC SIMULATOR الخاص بك', "رمزك: {code}\n\nالرمز صالح لمدة 10 دقائق ويُستخدم مرة واحدة. لا تعطه لأي شخص.\nإذا لم تطلبه، فتجاهل هذه الرسالة.", 'لديك حساب بالفعل', "طُلب إنشاء حساب بهذا العنوان، لكنه مرتبط بحساب موجود.\nسجّل الدخول أو استخدم «هل نسيت كلمة المرور؟».\nإذا لم تكن أنت، فتجاهل هذه الرسالة."],
        'ur' => ['آپ کا VTC SIMULATOR کوڈ', "آپ کا کوڈ: {code}\n\nیہ 10 منٹ تک درست ہے اور صرف ایک بار استعمال ہو سکتا ہے۔ اسے کسی کو نہ دیں۔\nاگر آپ نے یہ نہیں مانگا تو اس پیغام کو نظر انداز کریں۔", 'آپ کا اکاؤنٹ پہلے سے موجود ہے', "اس پتے سے رجسٹریشن کی درخواست کی گئی، مگر اس کا اکاؤنٹ پہلے سے موجود ہے۔\nلاگ ان کریں یا «پاس ورڈ بھول گئے؟» استعمال کریں۔\nاگر یہ آپ نہیں تھے تو اس پیغام کو نظر انداز کریں۔"],
    ];

    public static function sujet(string $k, string $l): string
    {
        return self::T[$l][$k === 'code' ? 0 : 2];
    }

    public static function corps(string $k, string $l): string
    {
        return self::T[$l][$k === 'code' ? 1 : 3];
    }
}
