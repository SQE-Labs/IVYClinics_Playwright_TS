import { test, expect } from "../fixtures/testfixtures";
import { BenefitLotsPage } from "../pages/BenefitLotsPage";
import testData from "../test-data/test-data.json"
import { utils } from "../utils/Utility";

test.describe("Benefit Lots Page", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("/benefit-lots");
    });
    //Positive test case
    test("@receptionist,Verify that user is able to create a Benefit Lot", async ({ page }) => {
        const benefitLotsPage = new BenefitLotsPage(page);
        await test.step("Navigate to the Appointment Registration Page", async () => {
            await benefitLotsPage.clickbenifitLotTab();
            await benefitLotsPage.clicknewLotButton();
        })
        await benefitLotsPage.selectProgram(testData.benefitLot.program);
        // await benefitLotsPage.selectProgram(testData.benefitLot.program);
        const lotCode = utils.generateProgramCode()
        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);
        await benefitLotsPage.clickCreateButton();
        await expect(benefitLotsPage.createdMessage, "Expected benefit lot created message to be visible.").toBeVisible();
    });
    //Negative test case
    test("@receptionist,Verify validation Message appears when user try to enter privious date in expiry date", async ({ page }) => {
        const benefitLotsPage = new BenefitLotsPage(page);
        await test.step("Navigate to the Appointment Registration Page", async () => {
            await benefitLotsPage.clickbenifitLotTab();
            await benefitLotsPage.clicknewLotButton();
        })
        await benefitLotsPage.selectProgram(testData.benefitLot.program);
        const lotCode = utils.generateProgramCode()
        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);
        await benefitLotsPage.clickCreateButton();
        await benefitLotsPage.clickbackToLotsButton()
        await benefitLotsPage.clicknewLotButton();
        // await benefitLotsPage.clickbenifitLotList()
        await benefitLotsPage.selectProgram(testData.benefitLot.program);
        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);
        await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate2);
        await benefitLotsPage.clickCreateButton();
        await expect(benefitLotsPage.expiryDateErrorMessage, "Expected validation message should appear.").toHaveText("Expiry date must be in the future")

    });
    //positive test case
    test("@receptionist,Verify that user is able to add cap and gernate coupon in Benefit Lot", async ({ page }) => {
        const benefitLotsPage = new BenefitLotsPage(page);
        await test.step("Navigate to the Appointment Registration Page", async () => {
            await benefitLotsPage.clickbenifitLotTab();
            await benefitLotsPage.clicknewLotButton();
        })
        await benefitLotsPage.selectProgram(testData.benefitLot.program);
        // await benefitLotsPage.selectProgram(testData.benefitLot.program);
        const lotCode = utils.generateProgramCode()
        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);
        await benefitLotsPage.clickCreateButton();
        await expect(benefitLotsPage.createdMessage, "Expected benefit lot created message to be visible.").toBeVisible();
        await benefitLotsPage.clickAddCap()
    });


    test("@receptionist, Verify coupon generation with 50% and gernates 100 coupon", async ({ page }) => {
        const benefitLotsPage = new BenefitLotsPage(page);

        await benefitLotsPage.clickbenifitLotTab();
        await benefitLotsPage.clicknewLotButton();

        await benefitLotsPage.selectProgram(testData.benefitLot.program);

        const lotCode = utils.generateProgramCode();

        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);

        await benefitLotsPage.clickCreateButton();

        await expect(benefitLotsPage.createdMessage).toBeVisible();

        await benefitLotsPage.configureCapPercentage("50");

        await benefitLotsPage.generateCouponCode();
        await benefitLotsPage.closeGenerateCouponPopup();

        await expect(benefitLotsPage.couponCodesHeading).toContainText('100');


    });

    test("@receptionist, Verify validation message appears when user enters a negative coupon count", async ({ page }) => {
        const benefitLotsPage = new BenefitLotsPage(page);
        await benefitLotsPage.clickbenifitLotTab();
        await benefitLotsPage.clicknewLotButton();
        await benefitLotsPage.selectProgram(testData.benefitLot.program);
        const lotCode = utils.generateProgramCode();
        await benefitLotsPage.enterLotCode(lotCode);
        await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
        await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
        await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
        await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
        await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode);
        await benefitLotsPage.enterNotes(testData.benefitLot.notes);
        await benefitLotsPage.clickCreateButton();
        await expect(benefitLotsPage.createdMessage).toBeVisible();
        await benefitLotsPage.configureCapPercentage("50");
        await benefitLotsPage.generateCodesButton.click();
        await benefitLotsPage.enterCouponCount("-100");
        await benefitLotsPage.clickGenerateButton();
        await expect(
            benefitLotsPage.invalidCountMessage
        ).toBeVisible();
        await expect(
            benefitLotsPage.invalidCountMessage
        ).toContainText("Enter a positive number of codes");
    });


    test("@receptionist, Verify user is able to create Benefit Lot and import manual coupon codes", async ({ page }) => {

        const benefitLotsPage = new BenefitLotsPage(page);

        const lotCode = utils.generateProgramCode();
        const couponCodes = utils.generateRandomCouponCodes(
            testData.benefitLot.couponCodeCount
        );

        await test.step("Navigate to Benefit Lots page", async () => {
            await benefitLotsPage.clickbenifitLotTab();
            await benefitLotsPage.clicknewLotButton();

            await expect(page).toHaveURL(/benefit/i);
        });

        await test.step("Create Benefit Lot", async () => {
            await benefitLotsPage.selectProgram(testData.benefitLot.program);
            await benefitLotsPage.enterLotCode(lotCode);
            await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
            await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
            await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
            await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
            await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode2);
            await benefitLotsPage.enterNotes(testData.benefitLot.notes);
            await benefitLotsPage.clickCreateButton();
        });

        await test.step("Configure Cap percentage", async () => {
            await benefitLotsPage.clickAddUpdateCapButton();

            await benefitLotsPage.enterCapPercentage(
                testData.benefitLot.capPercentage
            );

            await benefitLotsPage.clickSaveCapButton();
        });

        await test.step("Select Manual Import option", async () => {

            await benefitLotsPage.clickManualImportButton();
        });

        await test.step("Import coupon codes", async () => {
            await benefitLotsPage.enterCouponCodes(couponCodes);
            await benefitLotsPage.clickImportButton();

            await expect(
                benefitLotsPage.couponCodesHeading,
                "Coupon Codes section should be displayed after import"
            ).toBeVisible();

            await expect(
                benefitLotsPage.couponCodesHeading
            ).toContainText(String(couponCodes.length));
        });
    });


    test("@receptionist, Verify validation message appears when importing manual coupon codes without entering codes", async ({ page }) => {

        const benefitLotsPage = new BenefitLotsPage(page);

        const lotCode = utils.generateProgramCode();

        await test.step("Navigate to Benefit Lots page", async () => {
            await benefitLotsPage.clickbenifitLotTab();
            await benefitLotsPage.clicknewLotButton();

            await expect(page).toHaveURL(/benefit/i);
        });

        await test.step("Create Benefit Lot", async () => {
            await benefitLotsPage.selectProgram(testData.benefitLot.program);
            await benefitLotsPage.enterLotCode(lotCode);
            await benefitLotsPage.enterLotName(testData.benefitLot.lotName);
            await benefitLotsPage.enterWalletValue(testData.benefitLot.walletValue);
            await benefitLotsPage.enterExpiryDate(testData.benefitLot.expiryDate);
            await benefitLotsPage.selectDiscountTaxMode(testData.benefitLot.discountTaxMode);
            await benefitLotsPage.selectCodeGenerationMode(testData.benefitLot.codeGenerationMode2);
            await benefitLotsPage.enterNotes(testData.benefitLot.notes);
            await benefitLotsPage.clickCreateButton();
        });

        await test.step("Configure Cap percentage", async () => {
            await benefitLotsPage.clickAddUpdateCapButton();

            await benefitLotsPage.enterCapPercentage(
                testData.benefitLot.capPercentage
            );
            await benefitLotsPage.clickSaveCapButton();
        });

        await test.step("Select Manual Import option", async () => {
            await benefitLotsPage.clickManualImportButton();

        });

        await test.step("Import coupon codes", async () => {
            await benefitLotsPage.clickImportButton();
            await expect(
                benefitLotsPage.noCodesMessage,
                "no coupon code message should display"
            ).toBeVisible();

        });
    });
});