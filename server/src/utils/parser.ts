import fs from 'fs';
import csv, { Headers } from 'csv-parser';

export interface CSVParsingResult {
  schema: string[];
  data: any[];
}

export const getCSVSchemaAndSample = (filePath: string, sampleSize = 10): Promise<CSVParsingResult> => {
  return new Promise((resolve, reject) => {
    const results: any[] = [];
    let schema: string[] = [];
    
    const stream = fs.createReadStream(filePath).pipe(csv());

    stream.on('headers', (headers: string[]) => {
      schema = headers;
    });

    stream.on('data', (data: Record<string, string>) => {
      results.push(data);
      if (results.length >= sampleSize) {
        stream.destroy();
        resolve({ schema, data: results });
      }
    });

    stream.on('end', () => {
      resolve({ schema, data: results });
    });

    stream.on('error', (err: Error) => {
      reject(err);
    });
  });
};

export const processCSVInBatches = (filePath: string, batchSize: number, onBatch: (batch: any[]) => Promise<void>): Promise<number> => {
  return new Promise((resolve, reject) => {
    let currentBatch: any[] = [];
    let totalCount = 0;
    
    const stream = fs.createReadStream(filePath).pipe(csv());

    stream.on('data', async (data: Record<string, string>) => {
      currentBatch.push(data);
      totalCount++;

      if (currentBatch.length >= batchSize) {
        stream.pause();
        const batchToProcess = [...currentBatch];
        currentBatch = [];
        
        try {
          await onBatch(batchToProcess);
          stream.resume();
        } catch (error) {
          stream.destroy(error as Error);
        }
      }
    });

    stream.on('end', async () => {
      if (currentBatch.length > 0) {
        try {
          await onBatch(currentBatch);
        } catch (error) {
          return reject(error);
        }
      }
      resolve(totalCount);
    });

    stream.on('error', (err: Error) => {
      reject(err);
    });
  });
};
