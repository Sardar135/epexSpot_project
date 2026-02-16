import { Page } from "@playwright/test";
import * as fs from 'fs';
import * as path from 'path';

export class tableUtils {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Extract table data as an array
     * @param columnNames - Array of column names to extract (e.g., ['Low', 'High', 'Last', 'Weight Avg.'])
     * @param includeHeaders - Whether to include column headers as the first row (default: true)
     * @returns array with table data (first row contains headers if includeHeaders is true)
     */
    async extractTableData(
        columnNames: string[],
        includeHeaders: boolean = true
    ): Promise<string[][]> {
        // Get all headers from the table
        const headers = await this.page.locator('.js-table-values table thead tr:last-child th').allTextContents();
        
        // Clean headers and create a mapping
        const cleanHeaders = headers.map(h => h.replace(/\s+/g, ' ').replace(/\n/g, ' ').trim());
        
        // Find indices of requested columns
        const columnIndices: number[] = [];
        const foundColumns: string[] = [];
        
        for (const colName of columnNames) {
            const index = cleanHeaders.findIndex(h => h.includes(colName));
            if (index !== -1) {
                columnIndices.push(index);
                foundColumns.push(cleanHeaders[index]);
            }
        }

        if (columnIndices.length === 0) {
            throw new Error(`None of the specified columns found. Available columns: ${cleanHeaders.join(', ')}`);
        }

        // Get all table rows
        const rows = await this.page.locator('.js-table-values table tbody tr').all();
        
        // Extract data
        const tableData: string[][] = [];
        
        // Add headers as first row if requested
        if (includeHeaders) {
            tableData.push(foundColumns);
        }
        
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

            // Get cells data
            const cells = await row.locator('td').all();
            const rowData: string[] = [];
            
            // Add requested column data
            for (const colIndex of columnIndices) {
                if (colIndex < cells.length) {
                    const cellText = (await cells[colIndex].textContent())?.trim() || '';
                    rowData.push(cellText);
                } else {
                    rowData.push('');
                }
            }
            
            tableData.push(rowData);
        }
        
        console.log(`✓ Extracted ${tableData.length - (includeHeaders ? 1 : 0)} rows with ${foundColumns.length} columns`);
        
        return tableData;
    }

    /**
     * Convert array to CSV and save to file
     * @param data - array of data to convert to CSV
     * @param fileName - Name of the CSV file to save (default: 'table_data.csv')
     * @param outputDir - Output directory path (default: 'test-results/csv-exports')
     * @returns Path to the saved CSV file
     */
    async saveArrayToCSV(
        data: string[][],
        fileName: string = 'table_data.csv',
        outputDir: string = path.join(process.cwd(), 'test-results', 'csv-exports')
    ): Promise<string> {
        if (!data || data.length === 0) {
            throw new Error('Data array is empty. Cannot save to CSV.');
        }

        // Convert array to CSV format
        const csvRows = data.map(row => 
            row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
        );
        
        const csvContent = csvRows.join('\n');

        // Create directory if it doesn't exist
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        // Save to file
        const filePath = path.join(outputDir, fileName);
        fs.writeFileSync(filePath, csvContent, 'utf-8');
        
        console.log(`✓ CSV file saved to: ${filePath}`);
        console.log(`✓ Total rows in file: ${data.length}`);
        
        return filePath;
    }

    /**
     * Extract table data and save to CSV file (combines extractTableData and saveArrayToCSV)
     * @param columnNames - Array of column names to extract (e.g., ['Low', 'High', 'Last', 'Weight Avg.'])
     * @param fileName - Name of the CSV file to save (default: 'table_data.csv')
     * @param includeHeaders - Whether to include column headers in the CSV (default: true)
     * @returns Path to the saved CSV file
     */
    async extractTableDataToCSV(
        columnNames: string[],
        fileName: string = 'table_data.csv',
        includeHeaders: boolean = true
    ): Promise<string> {
        // Extract data as array
        const tableData = await this.extractTableData(columnNames, includeHeaders);
        
        // Save array to CSV
        const filePath = await this.saveArrayToCSV(tableData, fileName);
        
        return filePath;
    }
}