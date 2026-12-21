
import { Locator, Page,expect } from "@playwright/test";
import { BasePage } from "../base/BasePage";

export class TreatmentCatalogPage extends BasePage {

    readonly catalogHeading: Locator;
    readonly catalogSubtitle: Locator;
    readonly departmentDropdown: Locator;
    readonly searchTreatmentField: Locator;
    readonly addTreatmentButton: Locator;
    readonly treatmentProceduresTab: Locator;
    readonly serviceCodeField: Locator;
    readonly categoryDropdown : Locator;
    readonly walletRedemptionBucketDropdown: Locator;
    readonly serviceNameField : Locator;
    readonly descriptionField : Locator;
    readonly defaultPriceField : Locator;
    readonly appointmentDurationField: Locator;
    readonly activeCheckbox : Locator;
    readonly taxableServiceCheckbox : Locator;
    readonly hsnField : Locator;
    readonly createServiceButton :Locator;
    readonly addTreatmentModal : Locator;
    readonly departmentDropdownpopup: Locator;


    constructor(page: Page) {
        super(page);

        this.catalogHeading = page.getByRole("heading", {
            name: "Treatments / Procedures Catalog",
            exact: true
        });

        this.catalogSubtitle = page.getByText(
            "Manage treatments, procedures, and consultations",
            { exact: true }
        );

        this.departmentDropdown = page.locator("header").getByRole(
            "combobox"
        );

        this.searchTreatmentField = page.getByPlaceholder(
            "Search treatments / procedures...",
            { exact: true }
        );

        this.addTreatmentButton = page.getByRole("button", {
            name: "Add Treatment / Procedure",
            exact: true
        });

        this.treatmentProceduresTab = page.getByText(
            'Treatments / Procedures',
            { exact: true }
        );
        // Add Treatment form locators
        this.addTreatmentButton = page.getByRole("button", {
            name: "Add Treatment / Procedure"
        });
        this.departmentDropdownpopup = this.page.locator("#department");
        this.serviceCodeField = page.locator("#service-code");
        this.categoryDropdown = page.locator("#category");
        this.walletRedemptionBucketDropdown = page.locator("#wallet-redemption-bucket");
        this.serviceNameField = page.locator("#service-name");
        this.descriptionField = page.locator("#description");
        this.defaultPriceField = page.locator("#default-price");
        this.appointmentDurationField = page.locator("#appointment-duration-\\(minutes\\)");
        this.activeCheckbox = page.getByLabel("Active");
        this.taxableServiceCheckbox = page.getByLabel("Taxable Service");
        this.hsnField = page.locator("#hsn");
        this.createServiceButton = page.getByRole("button", {
            name: "Create Service"
        });
        this.addTreatmentModal = page.locator(".modal").filter({
            hasText: "Add Treatment / Procedure"
        });
    }


    async selectDepartment(department: string) {
        await this.departmentDropdown.selectOption({
            label: department
        });
    }

    async enterSearchTreatment(search: string) {
        await this.fill(this.searchTreatmentField, search);
    }

    async clickAddTreatmentButton() {
        await this.click(this.addTreatmentButton);
    }

    async getSelectedDepartment(): Promise<string> {
        return await this.departmentDropdown.locator(
            "option:checked"
        ).innerText();
    }
    async clickTreatmentProceduresTab() {
        await this.click(this.treatmentProceduresTab);
    }

    async enterServiceCode(code: string) {
        await this.serviceCodeField.fill(code);
    }

   async selectTreatmentDepartment(department: string) {
    await this.departmentDropdownpopup.waitFor({ state: "visible" });

    await this.departmentDropdownpopup.selectOption({
        label: department
    });
}

    async selectTreatmentCategory(category: string) {
        await this.categoryDropdown.selectOption(category);
    }

    async selectWalletRedemptionBucket(bucket: string) {
        await this.walletRedemptionBucketDropdown.selectOption(bucket);
    }

    async enterServiceName(name: string) {
        await this.serviceNameField.fill(name);
    }

    async enterDescription(description: string) {
        await this.descriptionField.fill(description);
    }

    async enterDefaultPrice(price: string) {
        await this.defaultPriceField.fill(price);
    }

    async enterAppointmentDuration(duration: string) {
        await this.appointmentDurationField.fill(duration);
    }

    async setActiveStatus(active: boolean) {
        await this.activeCheckbox.setChecked(active);
    }

    async setTaxableServiceStatus(taxable: boolean) {
        await this.taxableServiceCheckbox.setChecked(taxable);
    }

    async enterHSN(hsn: string) {
        await this.hsnField.fill(hsn);
    }

    async clickCreateServiceButton() {
        await this.createServiceButton.click();
    }
    async verifyAddTreatmentButtonByRole(role: string) {

    if (role === "receptionist" || role === "doctor") {

        await expect(
            this.addTreatmentButton,
            `Expected Add Treatment / Procedure button not to be visible for ${role}.`
        ).not.toBeVisible();

    } else {

        await expect(
            this.addTreatmentButton,
            `Expected Add Treatment / Procedure button to be visible for ${role}.`
        ).toBeVisible();

    }
}
}
