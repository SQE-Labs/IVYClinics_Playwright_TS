
import { Page, Locator } from "@playwright/test";
import { BasePage } from "../base/BasePage";

export class ActivateWalletCouponPage extends BasePage {

    readonly page: Page;
    readonly pageHeading: Locator;
    readonly couponCodeInput: Locator;
    readonly lookUpButton: Locator;

    readonly primaryPatientSection: Locator;
    readonly patientSearchInput: Locator;
    readonly patientOption: (patientName: string) => Locator;

    readonly activationPhoneSection: Locator;
    readonly activationPhone: Locator;

    readonly notesInput: Locator;
    readonly activateWalletButton: Locator;
    readonly successMessage: Locator;
    readonly benifitLotTab: Locator
    readonly ActiveWalletCoupon: Locator
    readonly firstBenefitLotRow: Locator
    readonly alreadyActivatedMessage: Locator
    readonly newLotButton: Locator;
    readonly programDropdown: Locator;
    readonly lotCodeInput: Locator;
    readonly lotNameInput: Locator;
    readonly walletValueInput: Locator;
    readonly expiryDateInput: Locator;
    readonly discountTaxModeDropdown: Locator;
    readonly codeGenerationModeDropdown: Locator;
    readonly notesInputField: Locator;
    readonly createButton: Locator;
    readonly createdMessage: Locator;
    readonly addUpdateCapButton: Locator;
    readonly capPercentage: Locator;
    readonly saveCapButton: Locator;
    readonly generateCodesButton: Locator;
    readonly generateButton: Locator;
    readonly closeModalButton: Locator;
    readonly couponCodesHeading: Locator;
    readonly activatePageHeading: Locator;
    readonly eligibleMessage: Locator;
    readonly alreadyActivatedText: Locator;
    readonly activationPhoneHeading: Locator;
    readonly selectPatientFirstMessage: Locator;
    readonly walletActivatedHeading: Locator;
    readonly activationSuccessfulHeading: Locator;
    readonly summaryValue: (label: string) => Locator;
    readonly couponTable: Locator;
    readonly couponRows: Locator;
    readonly expiredCouponMessage: Locator;
    readonly invalidCouponMessage: Locator;



    constructor(page: Page) {
        super(page);
        this.page = page;

        this.pageHeading = page.getByRole("heading", {
            name: "Activate Wallet Coupon"
        });
        this.expiredCouponMessage = page.getByText(
            "Coupon expired on 2026-07-25 and cannot be activated.",
            { exact: true }
        );

        this.invalidCouponMessage = page.getByText(
            "No coupon found with this code.",
            { exact: true }
        );
        this.benifitLotTab = this.page.locator('span').filter({ hasText: 'Benefit Lots' })

        this.couponCodeInput = page.getByRole("textbox", {
            name: "Coupon Code"
        });

        this.lookUpButton = page.getByRole("button", {
            name: "Look up"
        });

        this.primaryPatientSection = page.getByText("Primary Patient");

        this.patientSearchInput = page.getByRole("textbox", {
            name: "Search Patient"
        });

        this.patientOption = (patientName: string) =>
            page.getByText(patientName, { exact: true });

        this.activationPhoneSection = page.getByText("Activation Phone");

        this.activationPhone = page.locator("text=Activation Phone")
            .locator("..");

        this.notesInput = page.getByRole("textbox", {
            name: "Notes"
        });

        this.activateWalletButton = page.getByRole("button", {
            name: "Activate Wallet"
        });

        this.successMessage = page.getByRole("alert");
        this.ActiveWalletCoupon = page.locator('span:has-text("Activate Wallet Coupon")')
        this.firstBenefitLotRow = this.page.locator('//tbody/tr').first();
        this.alreadyActivatedMessage = this.page.locator('p._dangerInline_j66pa_99');
        this.benifitLotTab = page.locator('span').filter({ hasText: 'Benefit Lots' });

        this.newLotButton = page.getByRole('button', { name: 'New Lot' });

        this.programDropdown = page.getByLabel('Program');

        this.lotCodeInput = page.getByPlaceholder('e.g., LOT-A-2026');

        this.lotNameInput = page.getByRole('textbox', { name: 'Lot Name*' });

        this.walletValueInput = page.getByLabel('Wallet Value (Rs)');

        this.expiryDateInput = page.getByLabel('Expiry Date');

        this.discountTaxModeDropdown = page.getByLabel('Discount Tax Mode');

        this.codeGenerationModeDropdown = page.getByLabel('Code Generation Mode');

        this.notesInputField = page.getByLabel('Notes (optional)');

        this.createButton = page.getByRole('button', { name: 'Create Draft Lot' });

        this.createdMessage = page.getByText('Benefit lot created successfully');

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

        this.closeModalButton = page.getByRole('button', { name: 'Close modal' });

        this.couponCodesHeading = page.getByRole('heading', {
            name: /Coupon Codes/
        });

        this.activatePageHeading = page.getByRole("heading", {
            name: "Activate Wallet Coupon"
        });
        this.eligibleMessage = page.getByText("Coupon is eligible for activation.");
        this.alreadyActivatedText = page.getByText(/already activated/i);
        this.activationPhoneHeading = page.getByRole("heading", {
            name: "3. Activation phone"
        });
        this.selectPatientFirstMessage = page.getByText("Select a patient first.");
        this.walletActivatedHeading = page.getByRole("heading", {
            name: "Wallet activated"
        });
        this.activationSuccessfulHeading = page.getByRole("heading", {
            name: "Activation successful"
        });
        this.summaryValue = (label: string) =>
            page.getByText(label, { exact: true }).locator("..");
        this.couponTable = page.locator("table").filter({
            hasText: "ACTIVATED FOR"
        });
        this.couponRows = this.couponTable.locator("tbody tr");

    }

    async enterCouponCode(couponCode: string) {
        await this.fill(this.couponCodeInput, couponCode);
    }

    async clickLookUpButton() {
        await this.click(this.lookUpButton);
    }

    async searchPatient(patientName: string) {
        await this.fill(this.patientSearchInput, patientName);
    }

    async selectPatient(patientName: string) {
        await this.click(this.patientOption(patientName));
    }

    async enterNotes(notes: string) {
        await this.fill(this.notesInput, notes);
    }

    async clickActivateWalletButton() {
        await this.click(this.activateWalletButton);
    }
    async clickbenifitLot() {
        await this.click(this.benifitLotTab)
    }
    async clickActiveWalletCoupon() {
        await this.click(this.ActiveWalletCoupon)
    }
    async clickFirstBenefitLot() {
        await this.firstBenefitLotRow.getByRole('button', { name: 'Open' }).click();
    }
    async clickbenifitLotTab() {
        await this.click(this.benifitLotTab);
    }

    async clicknewLotButton() {
        await this.click(this.newLotButton);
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

    async enterNotes1(notes: string) {
        await this.fill(this.notesInput, notes);
    }

    async clickCreateButton() {
        await this.click(this.createButton);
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

    async closeGenerateCouponPopup() {
        await this.closeModalButton.click();
    }

    async getFirstUnactivatedCouponCode(): Promise<string> {
        await this.waitForElement(this.couponRows.first());
        const rowCount = await this.couponRows.count();

        for (let i = 0; i < rowCount; i++) {
            const cells = this.couponRows.nth(i).locator("td");
            const couponCodeText = (await cells.nth(0).innerText()).trim();
            const status = (await cells.nth(1).innerText()).trim().toUpperCase();
            const activatedFor = (await cells.nth(4).innerText()).trim();
            const notActivated =
                activatedFor === "" || /^[—–-]+$/.test(activatedFor);

            if (status === "GENERATED" && notActivated) {
                return couponCodeText;
            }
        }

        return "";
    }
    

}
