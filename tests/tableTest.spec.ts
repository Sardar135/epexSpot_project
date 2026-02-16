import { expect, test } from "../fixtures";

test.describe('Epexspot table test', async() => {
    test('Extract table data as array - Step by step', async ({ homePage, waitUtils, tableUtils }) => {
        await homePage.navigateToEpexspot();
        expect(await homePage.isLogoVisible()).toBeTruthy();
        await homePage.tableFilter.click();
        await waitUtils.waitForTableStable(homePage.page);
        
        // Step 1: Extract data as array
        const columns = ['Low', 'High', 'Last', 'Volume'];
        const tableData = await tableUtils.extractTableData(columns, true);
        
        // Step 3: Save to CSV
        const filePath = await tableUtils.saveArrayToCSV(
            tableData,
            'step_by_step_data.csv'
        );
    });

});