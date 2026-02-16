export class WaitUtils {
    /**
     * wait for table to stable by checking if rows are present, if not wait and check again until max attempts
     * @param page : Page
     * @returns : True | False
     */
    async waitForTableStable(page: any): Promise<boolean> {
        let max = 10;
        for (let i = 0; i < max; i++) {
            const rows = await page.$$('div.custom-tables tbody tr');
            const currentRowCount = rows.length;
            if (currentRowCount > 0) {
                return true;
            } else {
                await page.waitForTimeout(500);
                await this.waitForTableStable(page)
            }
            
        }
        throw new Error('Table did not stabilize within the timeout period');
    }
}