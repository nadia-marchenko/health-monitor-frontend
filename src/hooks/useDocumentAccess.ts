import { useState, useEffect, useCallback } from 'react';

interface UseDocumentAccessReturn {
  hasAccess: boolean | null;
  isLoading: boolean;
  error: string | null;
  checkAccess: () => Promise<void>;
}

export const useDocumentAccess = (documentUrl: string | null): UseDocumentAccessReturn => {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAccess = useCallback(async () => {
    if (!documentUrl) {
      setHasAccess(false);
      setError('No document URL provided');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('Checking document access for:', documentUrl);
      const response = await fetch(documentUrl, {
        method: 'HEAD',
        credentials: 'include'
      });
      
      console.log('Document access response:', response.status, response.statusText);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        setHasAccess(true);
        setError(null);
      } else if (response.status === 401) {
        setHasAccess(false);
        setError('Authentication required to access this document');
      } else if (response.status === 404) {
        setHasAccess(false);
        setError('Document not found');
      } else if (response.status === 405) {
        // HEAD method not supported, try GET instead
        console.log('HEAD not supported, trying GET request');
        const getResponse = await fetch(documentUrl, {
          method: 'GET',
          credentials: 'include'
        });
        
        if (getResponse.ok) {
          setHasAccess(true);
          setError(null);
        } else {
          setHasAccess(false);
          setError(`Document not accessible: ${getResponse.status} ${getResponse.statusText}`);
        }
      } else {
        setHasAccess(false);
        setError(`Document not accessible: ${response.status} ${response.statusText}`);
      }
    } catch (err) {
      console.error('Error checking document access:', err);
      setHasAccess(false);
      setError('Failed to check document access');
    } finally {
      setIsLoading(false);
    }
  }, [documentUrl]);

  useEffect(() => {
    if (documentUrl) {
      checkAccess();
    } else {
      setHasAccess(false);
      setError('No document URL provided');
    }
  }, [documentUrl, checkAccess]);

  return {
    hasAccess,
    isLoading,
    error,
    checkAccess
  };
};
