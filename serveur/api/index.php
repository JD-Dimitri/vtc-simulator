<?php
// API des comptes de VTC SIMULATOR. PHP 8.1 ou plus, sans dépendance. Adresse : api/index.php?r=<route>
declare(strict_types=1);
namespace Vtc;

require __DIR__ . '/noyau.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try {
    $app = new Noyau(Noyau::config());
    $app->repondre($_SERVER['REQUEST_METHOD'] ?? 'GET', (string) ($_GET['r'] ?? ''));
} catch (Refus $e) {
    http_response_code($e->getCode());
    echo json_encode(['erreur' => $e->getMessage()] + $e->plus, JSON_UNESCAPED_UNICODE);
} catch (\Throwable $e) {
    // Le journal garde le type et le lieu de l'erreur, jamais les données de la personne.
    error_log('vtc-api ' . get_class($e) . ' ' . basename($e->getFile()) . ':' . $e->getLine());
    http_response_code(503);
    echo '{"erreur":"indisponible"}';
}
