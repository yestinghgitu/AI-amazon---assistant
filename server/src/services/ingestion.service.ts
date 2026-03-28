import fsPromises from 'fs/promises'; // Renamed to avoid conflict with 'fs'
import fs from 'fs'; // For the callback-based unlink
import { getCSVSchemaAndSample, processCSVInBatches } from '../utils/parser';
import { db } from '../db';
import { aiService } from './ai.service';

export const ingestionService = {
  async initiateUploadProcessing(filePath: string) {
    console.log(`[ingestionService] Initiating processing for ${filePath}`);
    
    // 1. Get schema and sample data fast (first 10 rows)
    const { schema, data: sampleData } = await getCSVSchemaAndSample(filePath);
    
    // 2. Identify columns using AI
    const mapping = await aiService.detectColumns(schema, sampleData);
    
    // 3. Store metadata and capture the shared uploadId
    const uploadId = await db.insertMeta({
      filename: filePath.split('/').pop() || filePath,
      status: 'PROCESSING',
      schema: JSON.stringify(schema),
      column_mapping: JSON.stringify(mapping)
    });

    // 4. Start background processing (do NOT await), passing the same uploadId
    this.processStreamInBackground(filePath, mapping, uploadId).catch(err => {
      console.error('[Background Processor Error]:', err);
    });

    return { schema, status: 'PROCESSING' };
  },

  async processStreamInBackground(filePath: string, mapping: any, uploadId: string) {
    const startTime = Date.now();
    try {
      console.log(`[ingestionService] Starting background batch stream for ${filePath} (ID: ${uploadId})`);
      
      let batchIndex = 0;
      const totalCount = await processCSVInBatches(filePath, 2000, async (batch) => {
        batchIndex++;
        // Validate batch
        this.validateNumericColumns(mapping, batch);
        // Insert batch into SQLite with the shared upload_id
        await db.insertRecords(batch, uploadId);
        console.log(`[ingestionService] Processed batch #${batchIndex} (${batch.length} records)`);
      });

      const duration = Date.now() - startTime;
      console.log(`[ingestionService] Successfully completed processing ${totalCount} records in ${duration}ms.`);
      
      // Cleanup file after processing
      fs.unlink(filePath, (err) => {
        if (err) console.error(`Failed to delete processed file ${filePath}`);
      });
      
    } catch (error) {
      console.error(`[ingestionService] Failed during background processing (after ${(Date.now() - startTime)}ms):`, error);
      // Here you could update the the DB metadata status to 'FAILED'
    }
  },

  validateNumericColumns(mapping: any, data: any[]) {
    // Expected numeric business columns
    const numericKeys = ['revenue', 'orders'];

    for (const key of numericKeys) {
      const dbColName = mapping[key]?.columnName;
      if (!dbColName) continue;

      for (let i = 0; i < data.length; i++) {
        const val = data[i][dbColName];
        if (val !== undefined && val !== null && val.trim() !== '') {
          // Remove commas and currency symbols for checking
          const cleanVal = String(val).replace(/[^0-9.-]+/g, '').trim();
          if (isNaN(Number(cleanVal))) {
            throw new Error(`Invalid numeric data in column "${dbColName}" identified as "${key}": "${val}"`);
          }
        }
      }
    }
  }
};
