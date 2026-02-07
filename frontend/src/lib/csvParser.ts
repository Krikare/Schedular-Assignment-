import { CsvParseResult } from '@/types';

export const parseCSV = (file: File): Promise<CsvParseResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        
        const emails: string[] = [];
        let validEmails = 0;
        let invalidEmails = 0;
        
        lines.forEach((line, index) => {
          // Skip header if it looks like one
          if (index === 0 && (line.toLowerCase().includes('email') || line.toLowerCase().includes('mail'))) {
            return;
          }
          
          // Split by comma and extract emails
          const parts = line.split(',').map(part => part.trim());
          
          parts.forEach(part => {
            const email = part.replace(/"/g, '').trim();
            if (email) {
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (emailRegex.test(email)) {
                emails.push(email);
                validEmails++;
              } else {
                invalidEmails++;
              }
            }
          });
        });
        
        resolve({
          emails,
          totalRows: lines.length,
          validEmails,
          invalidEmails,
        });
      } catch (error) {
        reject(new Error('Failed to parse CSV file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};