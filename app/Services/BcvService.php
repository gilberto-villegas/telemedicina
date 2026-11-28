<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class BcvService
{
    /**
     * Cache duration in seconds (1 hour)
     */
    protected const CACHE_TTL = 3600;

    /**
     * Obtener la tasa de cambio oficial del BCV (USD a VES)
     */
    public function getExchangeRate(bool $forceRefresh = false): float
    {
        if ($forceRefresh) {
            Cache::forget('bcv_exchange_rate');
        }

        return (float) Cache::remember('bcv_exchange_rate', self::CACHE_TTL, function () {
            // 1. Intentar scraping directo del portal oficial del Banco Central de Venezuela
            $rate = $this->fetchFromOfficialBcv();
            if ($rate !== null && $rate > 1.0) {
                return $rate;
            }

            // 2. Si bcv.org.ve falla o está inaccesible, consultar servicio espejo confiable de BCV
            $mirrorRate = $this->fetchFromMirror();
            if ($mirrorRate !== null && $mirrorRate > 1.0) {
                return $mirrorRate;
            }

            // 3. Fallback de contingencia configurado en .env o último valor oficial conocido
            $fallback = (float) env('BCV_FALLBACK_RATE', 928.5454);
            Log::warning("BcvService: Usando tasa de contingencia ({$fallback} VES/USD)");
            return $fallback;
        });
    }

    /**
     * Consultar directamente el portal web del Banco Central de Venezuela (https://www.bcv.org.ve/)
     */
    protected function fetchFromOfficialBcv(): ?float
    {
        try {
            $response = Http::withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language' => 'es-ES,es;q=0.9,en;q=0.8',
                'Cache-Control' => 'no-cache',
                'Pragma' => 'no-cache',
            ])
            ->withOptions([
                'verify' => false,
                'curl' => [
                    CURLOPT_SSL_CIPHER_LIST => 'DEFAULT@SECLEVEL=1',
                ],
            ])
            ->timeout(15)
            ->get('https://www.bcv.org.ve/');

            if ($response->successful()) {
                $html = $response->body();
                $rate = $this->parseRateFromHtml($html);
                if ($rate && $rate > 1.0) {
                    Log::info("Tasa BCV obtenida exitosamente desde https://www.bcv.org.ve/: {$rate}");
                    return $rate;
                }
                Log::warning("No se pudo extraer la tasa del dólar desde el HTML de bcv.org.ve.");
            } else {
                Log::warning("Error HTTP en https://www.bcv.org.ve/: " . $response->status());
            }
        } catch (\Exception $e) {
            Log::warning("Error al conectar con https://www.bcv.org.ve/: " . $e->getMessage());
        }

        return null;
    }

    /**
     * Extraer el valor numérico de la tasa USD del HTML oficial del BCV
     */
    protected function parseRateFromHtml(string $html): ?float
    {
        // 1. Selector principal: Contenedor id="dolar" y etiqueta strong con o sin atributos de clase
        // Estructura oficial BCV: <div id="dolar" ...> ... <strong class="strong-tb">928,54540000</strong> ... </div>
        if (preg_match('/id=["\']dolar["\'][\s\S]*?<strong[^>]*>\s*([\d,.]+)\s*<\/strong>/i', $html, $matches)) {
            return $this->cleanRateNumber($matches[1]);
        }

        // 2. Selector alternativo: Sección USD seguida de strong
        if (preg_match('/USD[\s\S]*?<strong[^>]*>\s*([\d,.]+)\s*<\/strong>/i', $html, $matches)) {
            return $this->cleanRateNumber($matches[1]);
        }

        // 3. Selector alternativo: Bloque con recuadrotsmc y dollar
        if (preg_match('/recuadrotsmc[\s\S]*?dollar[\s\S]*?<strong[^>]*>\s*([\d,.]+)\s*<\/strong>/i', $html, $matches)) {
            return $this->cleanRateNumber($matches[1]);
        }

        return null;
    }

    /**
     * Consultar espejo confiable de contingencia (DolarApi oficial)
     */
    protected function fetchFromMirror(): ?float
    {
        try {
            $response = Http::withoutVerifying()
                ->timeout(8)
                ->get('https://ve.dolarapi.com/v1/dolares/oficial');

            if ($response->successful()) {
                $data = $response->json();
                if (isset($data['promedio']) && (float) $data['promedio'] > 1.0) {
                    $rate = (float) $data['promedio'];
                    Log::info("Tasa BCV obtenida exitosamente desde espejo DolarApi: {$rate}");
                    return $rate;
                }
            }
        } catch (\Exception $e) {
            Log::warning("Error al consultar espejo secundario BCV: " . $e->getMessage());
        }

        return null;
    }

    /**
     * Limpiar y convertir string numérico a float (maneja separadores venezolanos de miles '.' y decimales ',')
     */
    protected function cleanRateNumber(string $raw): ?float
    {
        $raw = trim($raw);
        if (strpos($raw, '.') !== false && strpos($raw, ',') !== false) {
            if (strrpos($raw, ',') > strrpos($raw, '.')) {
                $raw = str_replace('.', '', $raw);
                $raw = str_replace(',', '.', $raw);
            } else {
                $raw = str_replace(',', '', $raw);
            }
        } else {
            $raw = str_replace(',', '.', $raw);
        }

        $rate = (float) $raw;
        return $rate > 0 ? $rate : null;
    }
}
