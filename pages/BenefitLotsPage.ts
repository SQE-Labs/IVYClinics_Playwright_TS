import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class BenefitLotsPage extends BasePage {

    readonly createBenefitLotHeading: Locator;
    readonly benifitLotTab: Locator
    readonly programDropdown: Locator;
    readonly lotCodeInput: Locator;
    readonly lotNameInput: Locator;
    readonly walletValueInput: Locator;
    readonly expiryDateInput: Locator;
    readonly discountTaxModeDropdown: Locator;
    readonly codeGenerationModeDropdown: Locator;
    readonly notesInput: Locator;
    readonly closeButton: Locator;
    readonly createButton: Locator;
    readonly cancelButton: Locator;
    readonly newLotButton: Locator;
    readonly createdMessage: Locator;
    readonly expiryDateErrorMessage: Locator;
    readonly backToLotsButton: Locator;
    readonly benifitLotList: Locator;
    readonly addCap: Locator;
    readonly addUpdateCapButton: Locator;
    readonly capPercentage: Locator;
    readonly saveCapButton: Locator;
    readonly generateCodesButton: Locator;
    readonly generateButton: Locator;
    readonly couponCodeCell: Locator;
    readonly closeModalButton: Locator;
    readonly couponCodesHeading: Locator;
    readonly couponCodeRows: Locator;
    readonly couponCountInput: Locator;
    readonly invalidCountMessage: Locator;
    readonly manualImportButton: Locator;
    readonly importButton: Locator;
    readonly noCodesMessage: Locator;
    readonly createdMessagePopup: Locator;
    readonly alertMessage: Locator;


    constructor(page: Page) {
        super(page);

        this.createBenefitLotHeading = page.getByRole('heading', {
            name: 'Create Benefit Lot'
        });
        this.programDropdown = page.getByLabel('Program');
        this.lotCodeInput = page.getByPlaceholder('e.g., LOT-A-2026');
        this.lotNameInput = page.getByRole('textbox', { name: 'Lot Name*' })
        this.walletValueInput = page.getByLabel('Wallet Value (Rs)');
        this.expiryDateInput = page.getByLabel('Expiry Date');
        this.discountTaxModeDropdown = page.getByLabel('Discount Tax Mode');
        this.codeGenerationModeDropdown = page.getByLabel(
            'Code Generation Mode'
        );
        this.notesInput = page.getByLabel('Notes (optional)');
        this.closeButton = page.getByRole('button', {
            name: 'Close'
        });
        this.createButton = this.page.getByRole('button', { name: 'Create Draft Lot' })
        this.cancelButton = this.page.getByRole('button', { name: 'Create Draft Lot' })
        this.benifitLotTab = this.page.locator('span').filter({ hasText: 'Benefit Lots' })
        this.newLotButton = this.page.getByRole('button', { name: 'New Lot' })
        this.createdMessagePopup = this.page.getByText('Created')
        this.expiryDateErrorMessage = this.page.getByRole('alert')
        this.backToLotsButton = this.page.getByRole('button', { name: 'Back to Lots' })
        this.benifitLotList = this.page.locator("tbody tr").first().getByRole("button", { name: "Open" })
        this.addCap = this.page.getByText('Add / Update Cap', { exact: true })
        this.addUpdateCapButton = page.getByRole('button', { name: 'Add / Update Cap' });
        this.capPercentage = page.getByRole('spinbutton', {
            name: 'Cap % (of line subtotal,'
        });
        this.saveCapButton = page.getByRole('button', { name: 'Save Cap' });
        this.generateCodesButton = page.getByRole('button', { name: 'Generate Codes' });
        this.generateButton = page.getByRole('button', {
            name: 'Generate',
            exact: true
        });
        this.couponCodeCell = page.getByRole('cell', {
            name: '2DXDGWM49654',
            exact: true
        });
        this.closeModalButton = page.getByRole('button', { name: 'Close modal' });
        this.couponCodesHeading = page.getByRole('heading', {
            name: /Coupon Codes/
        });

        this.couponCodeRows = page.locator('tbody tr');
        this.couponCountInput = page.getByRole('spinbutton');

        this.invalidCountMessage = page.getByText(
            /Enter a positive number of codes/i
        );

        this.createdMessage = this.page.getByText('Created')
        this.manualImportButton = page.getByRole('button', {
            name: 'Manual Import'
        });
        this.importButton = page.getByRole('button', {
            name: 'Import',
            exact: true
        });
        this.noCodesMessage = page.getByText("No codes", { exact: true });
        this.alertMessage = this.page.getByRole('alert')
    }

    async selectProgram(program: string) {
        await this.programDropdown.selectOption(program);
    }

    async enterLotCode(lotCode: string) {
        await this.fill(this.lotCodeInput, lotCode);
    }

    async enterLotName(lotName: string) {
        await this.fill(this.lotNameInput, lotName);
    }

    async enterWalletValue(value: string) {
        await this.fill(this.walletValueInput, value);
    }

    async enterExpiryDate(date: string) {
        await this.fill(this.expiryDateInput, date);
    }

    async selectDiscountTaxMode(mode: string) {
        await this.discountTaxModeDropdown.selectOption(mode);
    }

    async selectCodeGenerationMode(mode: string) {
        await this.codeGenerationModeDropdown.selectOption(mode);
    }
    async enterNotes(notes: string) {
        await this.fill(this.notesInput, notes);
    }

    async clickCreateButton() {
        await this.click(this.createButton);
    }

    async clickCancelButton() {
        await this.click(this.cancelButton);
    }
    async clickCloseButton() {
        await this.click(this.closeButton);
    }
    async clickbenifitLotTab() {
        await this.click(this.benifitLotTab)
    }
    async clicknewLotButton() {
        await this.click(this.newLotButton)
    }
    async clickbackToLotsButton() {
        await this.click(this.backToLotsButton)
    }
    async clickbenifitLotList() {
        await this.click(this.benifitLotList)
    }
    async clickAddCap() {
        await this.click(this.addCap)
    }
    async configureCapPercentage(percentage: string) {
        await this.addUpdateCapButton.click();
        await this.capPercentage.fill(percentage);
        await this.saveCapButton.click();
    }

    async generateCouponCode() {
        await this.generateCodesButton.click();
        await this.generateButton.click();
    }

    async verifyCouponCode() {
        await this.couponCodeCell.waitFor({ state: 'visible' });
        return await this.couponCodeCell.innerText();
    }
    async closeGenerateCouponPopup() {
        await this.closeModalButton.click();
    }
    async getGeneratedCouponCount() {
        const headingText = await this.page
            .getByRole('heading', { name: /Coupon Codes/ })
            .innerText();

        return Number(headingText.match(/\((\d+)\)/)?.[1]);
    }
    async enterCouponCount(count: string) {
        await this.couponCountInput.fill(count);
    }

    async clickGenerateButton() {
        await this.generateButton.click();
    }
    async clickAddUpdateCapButton() {
        await this.page.getByRole('button', { name: 'Add / Update Cap' }).click();
    }

    async enterCapPercentage(value: string) {
        await this.page.getByRole('spinbutton', {
            name: /Cap %/
        }).fill(value);
    }

    async clickSaveCapButton() {
        await this.page.getByRole('button', { name: 'Save Cap' }).click();
    }

    async clickManualImportButton() {
        await this.manualImportButton.click();
    }

    async enterCouponCodes(codes: string[]) {
        await this.page.getByRole('textbox', { name: 'Codes' })
            .fill(codes.join('\n'));
    }

    async clickImportButton() {
        await this.importButton.click();
    }

    async getCouponCodesHeading() {
        return this.couponCodesHeading;
    }

    async getManualImportButton() {
        return this.manualImportButton;
    }
    async verifyNewLotButtonByRole(role: string) {
    if (role === "receptionist") {
        await expect(
            this.newLotButton,
            "Expected New Lot button not to be visible for Receptionist."
        ).not.toBeVisible();
    } else {
        await expect(
            this.newLotButton,
            "Expected New Lot button to be visible for other roles."
        ).toBeVisible();
    }
}
   
}