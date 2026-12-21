import { test, expect } from "../fixtures/testfixtures";
import { TreatmentCatalogPage } from "../pages/TreatmentCatalogPage";
import testData from "../test-data/test-data.json";

test.describe("Treatments / Procedures Catalog Page", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("/treatments-procedures");
    });

    // Positive Test Case 1
    test("@receptionist,Verify Treatments Catalog heading and subtitle", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        await test.step("Verify catalog heading", async () => {
            await expect(
                treatmentPage.catalogHeading,
                "Expected Treatments / Procedures Catalog heading to be visible."
            ).toBeVisible();
        });

        await test.step("Verify catalog subtitle", async () => {
            await expect(
                treatmentPage.catalogSubtitle,
                "Expected catalog subtitle to be visible."
            ).toBeVisible();
        });
    });

    // Positive Test Case 2
    test("@receptionist,Verify department dropdown and available departments", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        await test.step("Verify department dropdown visibility", async () => {
            await expect(
                treatmentPage.departmentDropdown,
                "Expected department dropdown to be visible."
            ).toBeVisible();
        });

        await test.step("Verify available departments", async () => {
            const departmentNames = testData.treatmentCatalog.departments.map(
                department => department.name
            );

            await expect(
                treatmentPage.departmentDropdown.locator("option")
            ).toHaveText(departmentNames);
        });
    });

    // Positive Test Case 3 
    test("@receptionist,Verify selection of all departments one by one", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        for (const department of testData.treatmentCatalog.departments) {

            await test.step(`Verify ${department.name} department selection`, async () => {

                await treatmentPage.selectDepartment(department.name);

                await expect.soft(
                    treatmentPage.departmentDropdown,
                    `Expected ${department.name} department to be selected.`
                ).toHaveValue(department.value);

            });
        }
    });

    // Positive Test Case 4
    test("@receptionist,Verify treatment search field", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        await test.step("Verify search field visibility", async () => {
            await expect(
                treatmentPage.searchTreatmentField,
                "Expected treatment search field to be visible."
            ).toBeVisible();
        });

        await test.step("Enter treatment name in search field", async () => {

            const searchText = testData.treatmentCatalog.searchTreatment;

            await treatmentPage.enterSearchTreatment(searchText);

            await expect(
                treatmentPage.searchTreatmentField,
                "Expected search field to contain entered treatment name."
            ).toHaveValue(searchText);
        });
    });

    // Positive Test Case 5
  test(" @receptionist,Verify Add Treatment / Procedure button", async ({ page }) => {

    const treatmentPage = new TreatmentCatalogPage(page);
    const role = process.env.USER_TYPE!;

    await treatmentPage.clickTreatmentProceduresTab();

    await test.step("Verify Add Treatment button visibility based on user role", async () => {

        await treatmentPage.verifyAddTreatmentButtonByRole(role);

    });

    if (role === "receptionist" || role === "doctor") {
        return;
    }

    await test.step("Verify Add Treatment button is enabled", async () => {

        await expect(
            treatmentPage.addTreatmentButton,
            "Expected Add Treatment / Procedure button to be enabled."
        ).toBeEnabled();

    });

});


    // Positive Test Case 6
    test("Verify adding a new treatment successfully", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        const treatmentData = testData.treatment;

        // Generate a unique Service Code on every execution
        const serviceCode =
            `${treatmentData.serviceCodePrefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

        await test.step("Open Add Treatment form", async () => {

            await treatmentPage.clickAddTreatmentButton();

            await expect(
                page.getByRole("heading", { name: "Add Treatment / Procedure" }),
                "Expected Add Treatment form to open."
            ).toBeVisible();

        });

        await test.step("Fill treatment details", async () => {

            await treatmentPage.selectTreatmentDepartment(treatmentData.department);
            await treatmentPage.enterServiceCode(serviceCode);
            await treatmentPage.selectTreatmentCategory(treatmentData.category);
            await treatmentPage.selectWalletRedemptionBucket(
                treatmentData.walletRedemptionBucket
            );
            await treatmentPage.enterServiceName(treatmentData.serviceName);
            await treatmentPage.enterDescription(treatmentData.description);
            await treatmentPage.enterDefaultPrice(treatmentData.defaultPrice);
            await treatmentPage.enterAppointmentDuration(
                treatmentData.appointmentDuration
            );
            await treatmentPage.setActiveStatus(treatmentData.active);
            await treatmentPage.setTaxableServiceStatus(treatmentData.taxableService);
            await treatmentPage.enterHSN(treatmentData.hsn);

        });

        await test.step("Verify entered treatment details", async () => {

            await expect(treatmentPage.serviceCodeField).toHaveValue(serviceCode);

            await expect(treatmentPage.serviceNameField).toHaveValue(
                treatmentData.serviceName
            );

            await expect(treatmentPage.defaultPriceField).toHaveValue(
                treatmentData.defaultPrice
            );

        });

        await test.step("Create new treatment", async () => {

            await treatmentPage.clickCreateServiceButton();

            await expect(
                page.getByRole("heading", { name: "Add Treatment / Procedure" }),
                "Expected Add Treatment form to close after creation."
            ).toBeHidden();

        });

        await test.step("Verify newly created treatment in catalog", async () => {

            await expect(
                page.getByText(treatmentData.serviceName, { exact: true }),
                "Expected newly created treatment to appear in the catalog."
            ).toBeVisible();

        });

    });
    // Negative Test Case
    test("Verify alert when Service Code already exists", async ({ page }) => {

        const treatmentPage = new TreatmentCatalogPage(page);
        await treatmentPage.clickTreatmentProceduresTab();

        const treatmentData = testData.treatment;
        const duplicateCode = treatmentData.duplicateServiceCode;

        await test.step("Open Add Treatment form", async () => {

            await treatmentPage.clickAddTreatmentButton();

            await expect(
                page.getByRole("heading", { name: "Add Treatment / Procedure" })
            ).toBeVisible();

        });

        await test.step("Enter treatment details with existing Service Code", async () => {

            await treatmentPage.selectTreatmentDepartment(treatmentData.department);
            await treatmentPage.enterServiceCode(duplicateCode);
            await treatmentPage.selectTreatmentCategory(treatmentData.category);
            await treatmentPage.selectWalletRedemptionBucket(
                treatmentData.walletRedemptionBucket
            );
            await treatmentPage.enterServiceName(treatmentData.serviceName);
            await treatmentPage.enterDescription(treatmentData.description);
            await treatmentPage.enterDefaultPrice(treatmentData.defaultPrice);
            await treatmentPage.enterAppointmentDuration(
                treatmentData.appointmentDuration
            );
            await treatmentPage.setActiveStatus(treatmentData.active);
            await treatmentPage.setTaxableServiceStatus(treatmentData.taxableService);
            await treatmentPage.enterHSN(treatmentData.hsn);

        });

        await test.step("Verify duplicate Service Code alert", async () => {

            await treatmentPage.clickCreateServiceButton();

            await expect(
                page.getByText(
                    `Service with code '${duplicateCode}' already exists`,
                    { exact: true }
                ),
                "Expected duplicate Service Code validation alert."
            ).toBeVisible();

        });
    });
});