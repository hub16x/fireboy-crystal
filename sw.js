(function() {
    const DOMINIO_RESPALDO = 'https://html5.gamedistribution.com/rvvASMiM/3790681b69584409b7f681a8e400102d';
    const originalFetch = window.fetch;

    window.fetch = async function(input, init) {
        let url = typeof input === 'string' ? input : input.url;
        
        try {
            // 1. Intentamos la petición normal a tu servidor
            const response = await originalFetch(input, init);
            
            // 2. Si da 404 y es un archivo del juego, actuamos
            if (response.status === 404) {
                const urlOriginal = new URL(url, window.location.href);
                const urlDestino = DOMINIO_RESPALDO + urlOriginal.pathname + urlOriginal.search;
                
                console.log(`[Fetch Interceptor] 404 detectado. Extrayendo de: ${urlDestino}`);
                
                // 3. El truco maestro: Usamos un iframe oculto para descargar el JSON limpio 
                // sin activar las restricciones de lectura del 'no-cors' de Fetch
                return new Promise((resolve, reject) => {
                    const iframe = document.createElement('iframe');
                    iframe.style.display = 'none';
                    iframe.src = urlDestino;
                    document.body.appendChild(iframe);
                    
                    iframe.onload = function() {
                        try {
                            // Extraemos el texto del JSON que el iframe logró renderizar
                            const jsonTexto = iframe.contentDocument.body.innerText || iframe.contentWindow.document.body.textContent;
                            document.body.removeChild(iframe);
                            
                            // Le devolvemos al juego una respuesta Fetch 100% real y con DATOS legibles
                            resolve(new Response(jsonTexto, {
                                status: 200,
                                statusText: 'OK',
                                headers: { 'Content-Type': 'application/json' }
                            }));
                        } catch (e) {
                            // Si el iframe también falla por políticas muy estrictas, devolvemos el 404
                            resolve(response);
                        }
                    };
                });
            }
            return response;
        } catch (error) {
            return originalFetch(input, init);
        }
    };
})();
