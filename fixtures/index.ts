import { test as base } from '@playwright/test';
import { homePage } from '../pages/homePage';
import { WaitUtils } from '../utils/waitUtils';
import { tableUtils } from '../utils/tableUtils';

type TestFixtures = {
    homePage: homePage;
    waitUtils: WaitUtils;
    tableUtils: tableUtils;
}

export const test = base.extend<TestFixtures>({
    homePage: async ({ page }, use) => {
        await use(new homePage(page));
    },
    waitUtils: async ({ }, use) => {
        await use(new WaitUtils());
    },
    tableUtils: async ({ page }, use) => {
        await use(new tableUtils(page));
    }
});

export { expect } from '@playwright/test';