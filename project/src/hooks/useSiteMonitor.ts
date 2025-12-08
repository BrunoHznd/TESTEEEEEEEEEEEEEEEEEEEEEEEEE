import { useState, useEffect, useCallback, useRef } from 'react';
import { Site } from '../types';

export const useSiteMonitor = () => {
  const [sites, setSites] = useState<Site[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const didHydrateRef = useRef(false);

  // Hydrate from localStorage on first mount
  useEffect(() => {
    if (didHydrateRef.current) return;
    didHydrateRef.current = true;

    try {
      const raw = localStorage.getItem('siteMonitor.sites');
      if (raw) {
        const parsed = JSON.parse(raw) as any[];
        const restored: Site[] = (parsed || []).map((s: any) => ({
          ...s,
          lastChecked: s?.lastChecked ? new Date(s.lastChecked) : new Date(),
        }));
        setSites(restored);
        return;
      }
    } catch (e) {
      console.warn('Falha ao carregar sites do localStorage:', e);
    }

    // Optional seed from environment if no saved sites
    const name = (import.meta as any)?.env?.VITE_DEFAULT_SITE_NAME as string | undefined;
    const url = (import.meta as any)?.env?.VITE_DEFAULT_SITE_URL as string | undefined;
    if (name && url) {
      const seeded: Site = {
        id: Date.now().toString(),
        name,
        url,
        expectedContent: undefined,
        checkContent: false,
        status: 'checking',
        lastChecked: new Date(),
        statusCode: 0,
        errorMessage: '',
        contentFound: false,
        uptime: 100,
        totalChecks: 0,
        successfulChecks: 0,
      };
      setSites([seeded]);
    }
  }, []);

  // Persist to localStorage whenever sites change
  useEffect(() => {
    try {
      const serializable = sites.map(s => ({
        ...s,
        lastChecked: s.lastChecked?.toISOString?.() || new Date().toISOString(),
      }));
      localStorage.setItem('siteMonitor.sites', JSON.stringify(serializable));
    } catch (e) {
      console.warn('Falha ao salvar sites no localStorage:', e);
    }
  }, [sites]);

  const checkSiteStatus = useCallback(async (site: Site): Promise<Partial<Site>> => {
    const startTime = Date.now();
    
    try {
      // Update status to checking
      setSites(prev => prev.map(s => 
        s.id === site.id ? { ...s, status: 'checking' as const } : s
      ));

      // Try to fetch the actual site with different approaches
      let response;
      let corsBlocked = false;
      
      try {
        // First try with CORS
        response = await fetch(site.url, {
          method: 'GET',
          mode: 'cors',
          signal: AbortSignal.timeout(15000),
          // Do not set forbidden headers like User-Agent in browsers
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
          }
        });
      } catch (corsError) {
        corsBlocked = true;
        console.log(`CORS bloqueado para ${site.url}, tentando método alternativo...`);
        
        // Try with no-cors mode (won't get content but can check if site responds)
        try {
          response = await fetch(site.url, {
            method: 'GET',
            mode: 'no-cors',
            signal: AbortSignal.timeout(15000)
          });
        } catch (noCorsError) {
          throw corsError; // Use original CORS error
        }
      }
      
      const responseTime = Date.now() - startTime;
      const statusCode = corsBlocked ? 0 : response.status;
      
      // For CORS blocked sites, assume they're online if we got a response
      if (corsBlocked) {
        const newTotalChecks = site.totalChecks + 1;
        const newSuccessfulChecks = site.successfulChecks + 1;
        
        return {
          status: 'online' as const,
          lastChecked: new Date(),
          responseTime,
          statusCode: 200,
          errorMessage: site.checkContent ? 'CORS bloqueado - verificação de conteúdo desabilitada' : '',
          contentFound: true, // Consider as found since we can't verify due to CORS
          totalChecks: newTotalChecks,
          successfulChecks: newSuccessfulChecks,
          uptime: Math.round((newSuccessfulChecks / newTotalChecks) * 100)
        };
      }
      
      // Check if response is successful (only for non-CORS requests)
      if (!response.ok) {
        const newTotalChecks = site.totalChecks + 1;
        return {
          status: 'offline' as const,
          lastChecked: new Date(),
          responseTime,
          statusCode,
          errorMessage: `HTTP ${statusCode}: ${response.statusText || 'Erro na resposta'}`,
          totalChecks: newTotalChecks,
          successfulChecks: site.successfulChecks,
          uptime: Math.round((site.successfulChecks / newTotalChecks) * 100),
          contentFound: false
        };
      }
      
      let contentFound = true;
      let errorMessage = '';
      
      // Check content if required
      if (site.checkContent && site.expectedContent) {
        try {
          const text = await response.text();
          const searchText = site.expectedContent.toLowerCase().trim();
          const pageText = text.toLowerCase();
          
          contentFound = pageText.includes(searchText);
          
          console.log(`Verificando conteúdo em ${site.url}:`);
          console.log(`Procurando por: "${site.expectedContent}"`);
          console.log(`Encontrado: ${contentFound}`);
          console.log(`Tamanho da página: ${text.length} caracteres`);
          
          // Check for common error patterns
          const errorPatterns = [
            'cannot get',
            'cannot post',
            'not found',
            '404',
            'page not found',
            'error 404',
            'site not found',
            'this site can\'t be reached',
            'server error',
            'internal server error',
            'service unavailable',
            'bad gateway',
            'gateway timeout'
          ];
          
          const hasError = errorPatterns.some(pattern => 
            pageText.includes(pattern)
          );
          
          if (hasError) {
            contentFound = false;
            const foundError = errorPatterns.find(pattern => pageText.includes(pattern));
            errorMessage = `Página contém erro: "${foundError}"`;
          } else if (!contentFound) {
            errorMessage = `Texto "${site.expectedContent}" não encontrado na página`;
          }
        } catch (textError) {
          contentFound = false;
          errorMessage = `Erro ao ler conteúdo: ${textError.message}`;
        }
      }
      
      const newTotalChecks = site.totalChecks + 1;
      const isSuccess = contentFound && response.ok;
      const newSuccessfulChecks = isSuccess ? site.successfulChecks + 1 : site.successfulChecks;
      
      return {
        status: isSuccess ? 'online' as const : 'offline' as const,
        lastChecked: new Date(),
        responseTime,
        statusCode,
        errorMessage: isSuccess ? '' : errorMessage,
        contentFound,
        totalChecks: newTotalChecks,
        successfulChecks: newSuccessfulChecks,
        uptime: Math.round((newSuccessfulChecks / newTotalChecks) * 100)
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const newTotalChecks = site.totalChecks + 1;
      
      let errorMessage = 'Erro de conexão';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Timeout - Site não respondeu em 15 segundos';
        } else if (error.message.includes('CORS')) {
          errorMessage = 'CORS bloqueado - Site não permite verificação externa';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Falha na conexão - Site offline ou bloqueado';
        } else {
          errorMessage = error.message;
        }
      }
      
      console.log(`Erro ao verificar ${site.url}: ${errorMessage}`);
      
      return {
        status: 'offline' as const,
        lastChecked: new Date(),
        responseTime,
        statusCode: 0,
        errorMessage,
        contentFound: false,
        totalChecks: newTotalChecks,
        successfulChecks: site.successfulChecks,
        uptime: Math.round((site.successfulChecks / newTotalChecks) * 100)
      };
    }
  }, []);

  const addSite = useCallback((name: string, url: string, expectedContent?: string) => {
    const newSite: Site = {
      id: Date.now().toString(),
      name,
      url,
      expectedContent,
      checkContent: !!expectedContent,
      status: 'checking',
      lastChecked: new Date(),
      statusCode: 0,
      errorMessage: '',
      contentFound: false,
      uptime: 100,
      totalChecks: 0,
      successfulChecks: 0
    };
    
    setSites(prev => [...prev, newSite]);
    
    // Check the new site immediately
    checkSiteStatus(newSite).then(update => {
      setSites(prev => prev.map(s => 
        s.id === newSite.id ? { ...s, ...update } : s
      ));
    });
  }, [checkSiteStatus]);

  const removeSite = useCallback((id: string) => {
    setSites(prev => prev.filter(s => s.id !== id));
  }, []);

  const checkAllSites = useCallback(async () => {
    if (sites.length === 0) return;
    
    const promises = sites.map(async (site) => {
      const update = await checkSiteStatus(site);
      return { id: site.id, update };
    });

    const results = await Promise.all(promises);
    
    setSites(prev => prev.map(site => {
      const result = results.find(r => r.id === site.id);
      return result ? { ...site, ...result.update } : site;
    }));
  }, [sites, checkSiteStatus]);

  useEffect(() => {
    if (!isMonitoring) return;

    const id = setInterval(() => {
      // call the latest version of the function
      checkAllSites();
    }, 10000); // Check every 10 seconds
    return () => clearInterval(id);
  }, [isMonitoring, checkAllSites]);

  return {
    sites,
    isMonitoring,
    addSite,
    removeSite,
    setIsMonitoring,
    checkAllSites
  };
};