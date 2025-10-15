import React, { useEffect, useState } from "react";
import { supabase } from "../App";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";

export function DatabaseStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error' | 'tables-missing'>('checking');
  const [error, setError] = useState<string>('');
  const [details, setDetails] = useState<string>('');

  useEffect(() => {
    checkDatabaseConnection();
  }, []);

  async function checkDatabaseConnection() {
    try {
      // Create timeout for database queries
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database connection timeout')), 10000)
      );
      
      // Check if tables exist
      const profileQuery = supabase
        .from('profiles')
        .select('count')
        .limit(1);
      
      const { data, error } = await Promise.race([profileQuery, timeoutPromise]) as any;
      
      if (error) {
        console.error('Database connection error:', error);
        
        if (error.code === '42P01') {
          setStatus('tables-missing');
          setError('Required tables do not exist');
          setDetails('The profiles and devices tables need to be created in your Supabase database.');
        } else if (error.code === '42501') {
          setStatus('error');
          setError('Permission denied - RLS policies not configured');
          setDetails('Row Level Security policies need to be set up for your tables.');
        } else {
          setStatus('error');
          setError(error.message || 'Unknown database error');
          setDetails('Check your Supabase connection and database setup.');
        }
      } else {
        // Also check devices table with timeout
        const deviceQuery = supabase
          .from('devices')
          .select('count')
          .limit(1);
          
        const { error: devError } = await Promise.race([deviceQuery, timeoutPromise]) as any;
          
        if (devError) {
          if (devError.code === '42P01') {
            setStatus('tables-missing');
            setError('Devices table does not exist');
            setDetails('The devices table needs to be created in your Supabase database.');
          } else {
            setStatus('error');
            setError(devError.message || 'Device table error');
            setDetails('Issue with devices table configuration.');
          }
        } else {
          setStatus('connected');
        }
      }
    } catch (err: any) {
      console.error('Database connection failed:', err);
      if (err.message === 'Database connection timeout') {
        setError('Connection timeout');
        setDetails('Database is taking too long to respond. Check your internet connection.');
      } else if (err.message?.includes('Failed to fetch')) {
        setError('Network connection error');
        setDetails('Cannot reach the database server. Please check your internet connection and try again.');
      } else {
        setError(err.message || 'Connection failed');
        setDetails('Unable to connect to the database.');
      }
      setStatus('error');
    }
  }

  function openDatabaseSetup() {
    window.open('/DATABASE_SETUP.md', '_blank');
  }

  if (status === 'checking') {
    return null; // Don't show anything while checking
  }

  if (status === 'error' || status === 'tables-missing') {
    return (
      <div className="p-4">
        <Alert className="border-red-200 bg-red-50">
          <AlertDescription>
            <div className="space-y-3">
              <div>
                <strong>Database Setup Required:</strong> {error}
              </div>
              <div className="text-sm text-red-700">
                {details}
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={openDatabaseSetup}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  View Setup Guide
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={checkDatabaseConnection}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  Retry Connection
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return null; // Don't show anything when connected
}