import { useEffect, useState } from 'react';

export interface AdminSession {
  adminId: string;
  email: string;
  type: "admin";
}

export function useAdminSession() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAdminSession = async () => {
      try {
        const response = await fetch('/api/auth/admin/profile');
        if (response.ok) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminSession();
    
    // Listen for storage changes (when logout happens in another tab)
    const handleStorageChange = () => {
      checkAdminSession();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Check session every 3 seconds to detect logout immediately
    const interval = setInterval(checkAdminSession, 3000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return { isAdmin, isLoading };
}

export interface CustomerSession {
  customerId: string;
  email: string;
  type: "customer";
}

export function useCustomerSession() {
  const [isCustomer, setIsCustomer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkCustomerSession = async () => {
      try {
        const response = await fetch('/api/auth/customer/profile');
        if (response.ok) {
          setIsCustomer(true);
        } else {
          setIsCustomer(false);
        }
      } catch (error) {
        setIsCustomer(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkCustomerSession();
  }, []);

  return { isCustomer, isLoading };
}
