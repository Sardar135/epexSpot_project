import { Locator, Page } from "@playwright/test";

export class homePage{
    public readonly page: Page;
    public readonly logo: Locator;
    public readonly errorMessage: Locator;
    public readonly tableFilter: Locator;
    public readonly beginButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.logo = page.locator('a.header-logo');
        this.errorMessage = page.getByRole('heading', { name: 'Let\'s confirm you are human' });
        this.tableFilter = page.getByLabel('Table');
        this.beginButton = page.getByRole('button', { name: 'Begin begin' });
    }

    async navigateToEpexspot(): Promise<void> {
        await this.page.goto(process.env.URL!);
    }

    async isLogoVisible(): Promise<boolean> {
        await this.page.waitForLoadState('networkidle');
        if(await this.errorMessage.isVisible()){
            await this.beginButton.click();
        }
        await this.page.waitForLoadState('networkidle');
        return await this.logo.isVisible();
    }
}