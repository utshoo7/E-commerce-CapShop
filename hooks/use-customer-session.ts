import { useEffect, useState } from 'react';

export interface CustomerReviewSession {
  customerId: string;
  email: string;
  type: "customer";
}

export function useCustomerSession() {
  const [session, setSession] = useState<CustomerReviewSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkCustomerSession = async () => {
      try {
        const response = await fetch('/api/auth/customer/profile');
        if (response.ok) {
          const data = await response.json();
          setSession(data);
        } else {
          setSession(null);
        }
      } catch (error) {
        setSession(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkCustomerSession();
    
    // Listen for storage changes (when logout happens in another tab)
    const handleStorageChange = () => {
      checkCustomerSession();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return { session, isLoading };
}
