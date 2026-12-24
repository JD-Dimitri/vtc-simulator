<?php
// Copier ce fichier sous le nom vtc-config.php, dans le dossier situé AU-DESSUS du site (hors du web), puis le remplir.
// Ne jamais publier la copie remplie : elle contient le mot de passe de la base et les clés d'envoi.
return [
    // Base créée dans cPanel, « Bases de données MySQL ». Les tables sont créées au premier appel.
    'dsn' => 'mysql:host=localhost;dbname=NOM_DE_LA_BASE;charset=utf8mb4',
    'utilisateur' => 'UTILISATEUR_DE_LA_BASE',
    'mot_de_passe' => '',
    // Au moins 32 caractères au hasard, à ne plus changer ensuite.
    'secret' => '',
    // Adresse d'expédition, créée dans cPanel sur votre domaine.
    'mail_de' => 'ne-pas-repondre@votre-domaine.fr',
    // Reçoit les messages de la page Contact. Jamais affichée sur le site.
    'mail_contact' => '',
    // Comptes administrateurs : adresses déjà inscrites et confirmées sur le site.
    'admins' => [],
    // SMS : service payant. Vide = seul l'e-mail est proposé. Clé API Brevo et nom d'expéditeur (11 caractères au plus).
    'sms_cle' => '',
    'sms_nom' => 'VTCSIM',
    'sms_max_jour' => 50,
];
