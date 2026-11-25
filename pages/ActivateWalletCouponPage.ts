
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



    constructor(page: Page) {
        super(page);
        this.page = page;

        this.pageHeading = page.getByRole("heading", {
            name: "Activate Wallet Coupon"
        });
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

}
