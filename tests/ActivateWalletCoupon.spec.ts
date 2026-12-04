
import { test, expect } from "../fixtures/testfixtures";
import { ActivateWalletCouponPage } from "../pages/ActivateWalletCouponPage";
import testData from "../test-data/test-data.json";
import { utils } from "../utils/Utility";

test.describe("Activate Wallet Coupon", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/Activate Wallet Coupon");
    });

    test("@receptionist, Verify that user is able to activate an unactivated wallet coupon for a particular patient", async ({ page, createpatient }) => {
        const activateCouponPage = new ActivateWalletCouponPage(page);
        await activateCouponPage.clickbenifitLotTab();
        await activateCouponPage.clicknewLotButton();
        await activateCouponPage.selectProgram(testData.benefitLot.program);
        const lotCode = utils.generateProgramCode();
        await activateCouponPage.enterLotCode(lotCode);
        await activateCouponPage.enterLotName(testData.benefitLot.lotName);
        await activateCouponPage.enterWalletValue(testData.benefitLot.walletValue);
        await activateCouponPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await activateCouponPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await activateCouponPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await activateCouponPage.enterNotes(testData.benefitLot.notes);
        await activateCouponPage.clickCreateButton();
        await activateCouponPage.configureCapPercentage("50");
        await activateCouponPage.generateCouponCode();
        await activateCouponPage.closeGenerateCouponPopup();
        await expect(activateCouponPage.couponCodesHeading).toContainText('100');
        let couponCode = "";
        await test.step("Navigate to Benefit Lots and find an unactivated coupon", async () => {
            await activateCouponPage.clickbenifitLot();
            await activateCouponPage.clickFirstBenefitLot();
            const couponTable = page.locator("table").filter({
                hasText: "ACTIVATED FOR"
            });
            const couponRows = couponTable.locator("tbody tr");
            await expect(couponRows.first()).toBeVisible();
            for (let i = 0; i < await couponRows.count(); i++) {
                const row = couponRows.nth(i);
                const cells = row.locator("td");
                const couponCodeText = (await cells.nth(0).innerText()).trim();
                const status = (await cells.nth(1).innerText()).trim().toUpperCase();
                const activatedFor = (await cells.nth(4).innerText()).trim();
                const notActivated =
                    activatedFor === "" || /^[—–-]+$/.test(activatedFor);
                if (status === "GENERATED" && notActivated) {
                    couponCode = couponCodeText;
                    break;
                }
            }
            expect(couponCode, "No unactivated coupon code found").not.toBe("");

        });
        await test.step("Navigate to Activate Wallet Coupon and look up coupon", async () => {
            await activateCouponPage.clickActiveWalletCoupon()
            await activateCouponPage.enterCouponCode(couponCode);
            await activateCouponPage.clickLookUpButton();
            await expect(page.getByText("Coupon is eligible for activation."))
                .toBeVisible();
        });
        await test.step("Search and select primary patient", async () => {
            await activateCouponPage.searchPatient(createpatient.firstName);
            await activateCouponPage.selectPatient(createpatient.firstName);
            await expect(activateCouponPage.activationPhoneSection).toBeVisible();
        });
        await test.step("Activate wallet coupon for patient", async () => {
            await activateCouponPage.enterNotes(testData.activateWalletCoupon.notes);
            await expect(activateCouponPage.activateWalletButton).toBeEnabled();
            await activateCouponPage.clickActivateWalletButton();
            await expect(activateCouponPage.successMessage).toBeVisible();
            await expect(page.getByRole("heading", {
                name: "Wallet activated"
            })).toBeVisible();
            await expect.soft(page.getByRole("heading", {
                name: "Activation successful"
            })).toBeVisible();
            await expect.soft(
                page.getByText("Coupon code", { exact: true }).locator("..")
            ).toContainText(couponCode)
            await expect.soft(
                page.getByText("Program", { exact: true }).locator("..")
            ).toContainText("1133");
            await expect.soft(
                page.getByText("Holder", { exact: true }).locator("..")
            ).toContainText(createpatient.firstName);
            await expect.soft(
                page.getByText("Phone", { exact: true }).locator("..")
            ).toContainText(createpatient.phoneNumber);
            // await expect.soft(
            //     page.getByText("Activated at", { exact: true }).locator("..")
            // ).toContainText(/\d{2}\/\d{2}\/\d{4}/);
            await expect.soft(
                page.getByText("Notes", { exact: true }).locator("..")
            ).toContainText(testData.activateWalletCoupon.notes);
        });
    });
    //Negative
    test("@receptionist, Verify that an already activated wallet coupon cannot be assigned to any patient again.", async ({ page, createpatient }) => {
        const activateCouponPage = new ActivateWalletCouponPage(page)
        await test.step("Navigate to Activate Wallet Coupon and look up coupon", async () => {
            await activateCouponPage.clickActiveWalletCoupon()
            await activateCouponPage.enterCouponCode(testData.activateWalletCoupon.alreadyUsedCoupon);
            await activateCouponPage.clickLookUpButton();
            await expect(activateCouponPage.alreadyActivatedMessage)
                .toContainText('already activated');
        });
    });
    test("@receptionist, Verify that an expired wallet coupon cannot be activated", async ({ page }) => {

        const activateCouponPage = new ActivateWalletCouponPage(page);

        await test.step("Navigate to Activate Wallet Coupon", async () => {
            await activateCouponPage.clickActiveWalletCoupon();

            await expect(activateCouponPage.activatePageHeading)
                .toBeVisible();
        });
        await test.step("Look up an expired coupon code", async () => {
            await activateCouponPage.enterCouponCode(
                testData.activateWalletCoupon.expiredCoupon
            );

            await activateCouponPage.clickLookUpButton();

            await expect(activateCouponPage.expiredCouponMessage)
                .toBeVisible();

            await expect(activateCouponPage.expiredCouponMessage)
                .toContainText(
                    testData.activateWalletCoupon.expiredCouponMessage
                );
        });
    });
    test("@receptionist, Verify that an invalid wallet coupon code displays an appropriate validation message", async ({ page }) => {

        const activateCouponPage = new ActivateWalletCouponPage(page);

        await test.step("Navigate to Activate Wallet Coupon", async () => {
            await activateCouponPage.clickActiveWalletCoupon();

            await expect(activateCouponPage.activatePageHeading)
                .toBeVisible();
        });
        await test.step("Enter an invalid coupon code", async () => {
            await activateCouponPage.enterCouponCode(
                testData.activateWalletCoupon.invalidCoupon
            );

            await activateCouponPage.clickLookUpButton();

            await expect(activateCouponPage.invalidCouponMessage)
                .toBeVisible();

            await expect(activateCouponPage.invalidCouponMessage)
                .toContainText(
                    testData.activateWalletCoupon.invalidCouponMessage
                );
        });
    });
    test("@receptionist, Verify that a wallet coupon cannot be activated without selecting a patient", async ({ page }) => {

        const activateCouponPage = new ActivateWalletCouponPage(page);
        const lotCode = utils.generateProgramCode();
        let couponCode = "";
        await test.step("Create a benefit lot and generate coupon codes", async () => {
            await activateCouponPage.clickbenifitLotTab();
            await activateCouponPage.clicknewLotButton();
            await activateCouponPage.selectProgram(testData.benefitLot.program);
            await activateCouponPage.enterLotCode(lotCode);
            await activateCouponPage.enterLotName(testData.benefitLot.lotName);
            await activateCouponPage.enterWalletValue(testData.benefitLot.walletValue);
            await activateCouponPage.enterExpiryDate(testData.benefitLot.expiryDate);
            await activateCouponPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
            await activateCouponPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
            await activateCouponPage.clickCreateButton();
            await activateCouponPage.configureCapPercentage(testData.benefitLot.capPercentage);
            await activateCouponPage.generateCouponCode();
            await activateCouponPage.closeGenerateCouponPopup();
            await expect(activateCouponPage.couponCodesHeading).toContainText("100");
        });

        await test.step("Find an unactivated coupon on the benefit lot", async () => {
            await activateCouponPage.clickbenifitLot();
            await activateCouponPage.clickFirstBenefitLot();
            couponCode = await activateCouponPage.getFirstUnactivatedCouponCode();
            expect(couponCode, "No unactivated coupon code found").not.toBe("");
        });

        await test.step("Look up the eligible wallet coupon", async () => {

            await activateCouponPage.clickActiveWalletCoupon();

            await expect(activateCouponPage.activatePageHeading).toBeVisible();

            await activateCouponPage.enterCouponCode(couponCode);
            await activateCouponPage.clickLookUpButton();

            await expect(activateCouponPage.eligibleMessage).toBeVisible();
        });
        await test.step("Verify activation is blocked without selecting a patient", async () => {

            await expect(activateCouponPage.selectPatientFirstMessage)
                .toBeVisible();

            await expect(activateCouponPage.activateWalletButton)
                .toBeDisabled();

        });
    });
    // test("@owner @receptionist,@hero Verify that user is able to activate an unactivated wallet coupon for a particular patient", async ({ page, createpatient }) => {

    //     const activateCouponPage = new ActivateWalletCouponPage(page);
    //     const userType = (process.env.USER_TYPE || "owner").toLowerCase();

    //     let couponCode = "";

    //     // STEP 1: Create Benefit Lot for all roles except Receptionist
    //     if (userType !== "receptionist") {

    //         await activateCouponPage.clickbenifitLotTab();
    //         await activateCouponPage.clicknewLotButton();
    //         await activateCouponPage.selectProgram(testData.benefitLot.program);

    //         const lotCode = utils.generateProgramCode();

    //         await activateCouponPage.enterLotCode(lotCode);
    //         await activateCouponPage.enterLotName(testData.benefitLot.lotName);
    //         await activateCouponPage.enterWalletValue(testData.benefitLot.walletValue);
    //         await activateCouponPage.enterExpiryDate(testData.benefitLot.expiryDate);
    //         await activateCouponPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
    //         await activateCouponPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
    //         await activateCouponPage.enterNotes(testData.benefitLot.notes);

    //         await activateCouponPage.clickCreateButton();
    //         await activateCouponPage.configureCapPercentage("50");
    //         await activateCouponPage.generateCouponCode();
    //         await activateCouponPage.closeGenerateCouponPopup();

    //         await expect(activateCouponPage.couponCodesHeading).toContainText("100");

    //         console.log("Benefit Lot created and coupon codes generated successfully.");
    //     }

    //     // STEP 2: Find an unused coupon
    //     await test.step("Find an unactivated wallet coupon", async () => {

    //         await activateCouponPage.clickbenifitLot();

    //         const benefitLotRows = page.locator("table tbody tr");
    //         await expect(benefitLotRows.first()).toBeVisible();

    //         const benefitLotCount = await benefitLotRows.count();
    //         let couponFound = false;

    //         for (let lotIndex = 0; lotIndex < benefitLotCount; lotIndex++) {

    //             await benefitLotRows.nth(lotIndex).click();

    //             const couponTable = page.locator("table").filter({
    //                 hasText: "ACTIVATED FOR"
    //             });

    //             const couponRows = couponTable.locator("tbody tr");
    //             const couponRowCount = await couponRows.count();

    //             for (let i = 0; i < couponRowCount; i++) {

    //                 const row = couponRows.nth(i);
    //                 const cells = row.locator("td");

    //                 const couponCodeText = (await cells.nth(0).innerText()).trim();
    //                 const status = (await cells.nth(1).innerText()).trim().toUpperCase();
    //                 const activatedFor = (await cells.nth(4).innerText()).trim();

    //                 const notActivated =
    //                     activatedFor === "" || /^[—–-]+$/.test(activatedFor);

    //                 if (status === "GENERATED" && notActivated && couponCodeText !== "") {
    //                     couponCode = couponCodeText;
    //                     couponFound = true;

    //                     console.log("Selected unactivated coupon:", couponCode);
    //                     break;
    //                 }
    //             }

    //             if (couponFound) {
    //                 break;
    //             }

    //             console.log(`No unused coupon in Benefit Lot ${lotIndex + 1}. Moving to next Benefit Lot.`);

    //             await page.goBack();
    //             await expect(benefitLotRows.first()).toBeVisible();
    //         }

    //         expect(couponCode, "No unactivated coupon code found in any Benefit Lot").not.toBe("");
    //     });

    //     // STEP 3: Look up coupon
    //     await test.step("Look up the selected coupon", async () => {

    //         await activateCouponPage.clickActiveWalletCoupon();
    //         await activateCouponPage.enterCouponCode(couponCode);
    //         await activateCouponPage.clickLookUpButton();

    //         await expect(page.getByText("Coupon is eligible for activation."))
    //             .toBeVisible();
    //     });

    //     // STEP 4: Search and select patient
    //     await test.step("Search and select primary patient", async () => {

    //         await activateCouponPage.searchPatient(createpatient.firstName);
    //         await activateCouponPage.selectPatient(createpatient.firstName);

    //         await expect(activateCouponPage.activationPhoneSection).toBeVisible();
    //     });

    //     // STEP 5: Activate coupon
    //     await test.step("Activate wallet coupon for patient", async () => {

    //         await activateCouponPage.enterNotes(testData.activateWalletCoupon.notes);

    //         await expect(activateCouponPage.activateWalletButton).toBeEnabled();

    //         await activateCouponPage.clickActivateWalletButton();

    //         await expect(activateCouponPage.successMessage).toBeVisible();

    //         await expect(page.getByRole("heading", {
    //             name: "Wallet activated"
    //         })).toBeVisible();

    //         await expect.soft(page.getByRole("heading", {
    //             name: "Activation successful"
    //         })).toBeVisible();

    //         await expect.soft(
    //             page.getByText("Coupon code", { exact: true }).locator("..")
    //         ).toContainText(couponCode);

    //         await expect.soft(
    //             page.getByText("Program", { exact: true }).locator("..")
    //         ).toContainText("1133");

    //         await expect.soft(
    //             page.getByText("Holder", { exact: true }).locator("..")
    //         ).toContainText(createpatient.firstName);

    //         await expect.soft(
    //             page.getByText("Phone", { exact: true }).locator("..")
    //         ).toContainText(createpatient.phoneNumber);

    //         // await expect.soft(
    //         //     page.getByText("Activated at", { exact: true }).locator("..")
    //         // ).toContainText(/\d{2}\/\d{2}\/\d{4}/);

    //         await expect.soft(
    //             page.getByText("Notes", { exact: true }).locator("..")
    //         ).toContainText(testData.activateWalletCoupon.notes);
    //     });
    // });
});



