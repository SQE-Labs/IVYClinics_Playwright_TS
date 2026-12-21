import { test, expect } from "../fixtures/testfixtures";
import { CommunicationsPage, COL } from "../pages/CommunicationPage";
import testData from "../test-data/test-data.json";

const data = testData.communications;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test.describe("Communications", () => {
    let comms: CommunicationsPage;

    test.beforeEach(async ({ page }) => {
        comms = new CommunicationsPage(page);
        await comms.open();
    });
    test("@owner,@receptionist,@doctor, Verify that Communications page loads with heading, subtitle and refresh button", async ({ page }) => {
        await test.step("Verify page header", async () => {
            await expect(comms.pageHeading, "Expected the Communications page heading to match the configured page title.").toHaveText(data.pageTitle);
            await expect(comms.pageSubtitle, "Expected the Communications page subtitle to be visible.").toBeVisible();
            await expect(comms.refreshButton, "Expected the Refresh button to be visible on the Communications page.").toBeVisible();
            await expect(comms.refreshButton, "Expected the Refresh button to be enabled.").toBeEnabled();
        });
        await test.step("Verify URL", async () => {
            await expect(page, "Expected the Communications page URL to end with /communications.").toHaveURL(/\/communications$/);
        });
    });

    test("@owner,@receptionist,@doctor, Verify that Communications menu is highlighted as active in the side navigation", async () => {
        await expect(comms.sideNavLink, "Expected the Communications menu to be highlighted as the active navigation item.").toHaveAttribute("aria-current", "page");
    });
    test("@owner, Verify that all stat cards (Total, Sent, Pending / Retry, Failed) are displayed with numeric values", async () => {
        for (const label of data.statLabels) {
            await test.step(`Verify stat card: ${label}`, async () => {
                await expect(comms.statCard(label), `Expected the ${label} stat card to be visible.`).toBeVisible();
                const value = await comms.getStatValue(label);
                expect(Number.isInteger(value), `${label} should be a whole number`).toBe(true);
                expect(value, `Expected the ${label} stat value to be zero or greater.`).toBeGreaterThanOrEqual(0);
            });
        }
    });

    test("@owner,@receptionist,@doctor Verify that Sent, Pending / Retry and Failed counts do not exceed the Total count", async () => {
        const total = await comms.getStatValue("Total");
        const sent = await comms.getStatValue("Sent");
        const pending = await comms.getStatValue("Pending / Retry");
        const failed = await comms.getStatValue("Failed");

        expect(sent, "Expected the Sent count to be less than or equal to the Total count.").toBeLessThanOrEqual(total);
        expect(pending, "Expected the Pending / Retry count to be less than or equal to the Total count.").toBeLessThanOrEqual(total);
        expect(failed, "Expected the Failed count to be less than or equal to the Total count.").toBeLessThanOrEqual(total);
        expect(sent + pending + failed, "Sum of buckets must not exceed Total").toBeLessThanOrEqual(total);
    });

    test("@owner,@receptionist,@doctor, Verify that the table shows at most one page of rows and each row has a Details button", async () => {
        const rowCount = await comms.getRowCount();
        expect(rowCount, "Expected the Communications table to show at least one message row.").toBeGreaterThan(0);
        expect(rowCount, `Expected no more than ${data.pageSize} rows to be displayed on the current page.`).toBeLessThanOrEqual(data.pageSize);

        for (let i = 0; i < rowCount; i++) {
            await expect(comms.rowDetailsButton(i), `Expected the Details button to be visible in table row ${i + 1}.`).toBeVisible();
        }
    });

    test("@owner,@receptionist,@doctor, Verify that every row has a valid Source badge (Instant / Scheduled)", async () => {
        const sources = await comms.getColumnTexts(COL.SOURCE);
        expect(sources.length, "Expected the Communications table to contain at least one Source value.").toBeGreaterThan(0);
        for (const s of sources) {
            expect(data.sources, `Unexpected source "${s}"`).toContain(s);
        }
    });

    test("@owner,@receptionist,@doctor, Verify that every row has a non-empty Status and Time value", async () => {
        const statuses = await comms.getColumnTexts(COL.STATUS);
        const times = await comms.getColumnTexts(COL.TIME);
        const validStatuses = data.statusFilters.map((s) => s.label).concat(["Cancelled"]);

        for (const s of statuses) {
            expect(s, "Expected every Status value to be non-empty.").not.toBe("");
            expect(validStatuses.map((v) => v.toLowerCase()), `Expected "${s}" to be a valid communication status.`).toContain(s.toLowerCase());
        }
        for (const t of times) {
            expect(t, `Expected the Time value "${t}" to use a valid communication date and time format.`).toMatch(/([A-Z][a-z]{2}\s\d{1,2},\s\d{1,2}:\d{2}\s?(AM|PM))/);
        }
    });

    test("@owner,@receptionist,@doctor Verify that cancelled messages show their scheduled time instead of a sent time", async () => {
        await comms.selectStatus("CANCELLED");

        const count = await comms.getRowCount();
        test.skip(count === 0, "No cancelled messages available in this environment");

        const times = await comms.getColumnTexts(COL.TIME);
        for (const t of times) {
            expect(t, `Expected cancelled message Time "${t}" to use the scheduled time format.`).toMatch(/^Scheduled\s/);
        }
    });
    test("@owner,@receptionist,@doctor Verify that Event column shows friendly labels and not raw enum names", async () => {
        test.fail(true, "Known issue: events like CUSTOMER_APPOINTMENT_CONFIRMED / RX_PDF are shown unformatted");

        const events = await comms.getColumnTexts(COL.EVENT);
        for (const e of events) {
            expect(e, `Event "${e}" looks like a raw enum`).not.toMatch(/^[A-Z]+(_[A-Z]+)+$/);
        }
    });

    test("@owner,@receptionist, Verify that filters default to All Status and All Events", async () => {
        await expect(comms.statusFilter, "Expected the Status filter to default to All Status.").toHaveValue("");
        await expect(comms.eventFilter, "Expected the Event filter to default to All Events.").toHaveValue("");
    });

    test("@owner,@receptionist,@doctor, Verify that filtering by Sent status shows only Sent messages", async () => {
        await comms.selectStatus("SENT");
        await expect(comms.tableRows.first(), "Expected at least one message row to be visible after filtering by Sent status.").toBeVisible();

        await expect
            .poll(async () => {
                const statuses = await comms.getColumnTexts(COL.STATUS);
                return statuses.length > 0 && statuses.every((s) => s === "Sent");
            }, "Expected the Sent filter to show only messages with Sent status.")
            .toBe(true);
    });

    for (const status of ["FAILED", "PENDING", "RETRY", "CANCELLED"]) {
        test(`@owner, Verify that filtering by ${status} status shows only ${status} messages`, async () => {
            const expectedLabel = data.statusFilters.find((s) => s.value === status)!.label;
            await comms.selectStatus(status);

            await expect
                .poll(async () => {
                    const statuses = await comms.getColumnTexts(COL.STATUS);
                    return statuses.every((s) => s.toLowerCase() === expectedLabel.toLowerCase());
                }, `Expected the ${status} filter to show only ${expectedLabel} messages.`)
                .toBe(true);
        });
    }

    test("@owner,@receptionist,@doctor, Verify that resetting filters to All shows the full list again", async () => {
        await comms.selectStatus("CANCELLED");
        const filteredCount = await comms.getRowCount();

        await comms.resetFilters();
        await expect(comms.tableRows.first(), "Expected message rows to remain visible after resetting the filters.").toBeVisible();

        await expect
            .poll(async () => {
                const statuses = new Set(await comms.getColumnTexts(COL.STATUS));
                return statuses.size > 1 || (await comms.getRowCount()) >= filteredCount;
            }, "Expected All filters to restore the full Communications list.")
            .toBe(true);
    });
    test("@owner,@receptionist,@doctor, Verify that pagination info and page indicator are displayed correctly on first page", async () => {
        const info = await comms.getPaginationInfo();
        const pages = await comms.getPageNumbers();

        expect(info.shown, "Expected the displayed row count not to exceed the configured page size.").toBeLessThanOrEqual(data.pageSize);
        expect(info.shown, "Expected pagination's shown count to match the number of visible table rows.").toBe(await comms.getRowCount());
        expect(pages.current, "Expected the pagination indicator to show the first page.").toBe(1);
        expect(pages.total, "Expected pagination to calculate the correct total number of pages.").toBe(Math.ceil(info.total / data.pageSize));

        await expect(comms.previousButton, "Expected the Previous button to be disabled on the first page.").toBeDisabled();
        if (pages.total > 1) {
            await expect(comms.nextButton, "Expected the Next button to be enabled when additional pages are available.").toBeEnabled();
        }
    });

    test("@owner,@receptionist,@doctor, Verify that user can move to the next page and back using pagination", async () => {
        const first = await comms.getPageNumbers();
        test.skip(first.total < 2, "Only one page of data available");

        const firstPageFirstRow = (await comms.tableRows.first().innerText()).trim();

        await test.step("Go to next page", async () => {
            await comms.clickNext();
            await expect(comms.pageNumber, `Expected the page indicator to show Page 2 of ${first.total}.`).toContainText(`Page 2 of ${first.total}`);
            await expect(comms.previousButton, "Expected the Previous button to be enabled after moving to the next page.").toBeEnabled();
            await expect(comms.tableRows.first(), "Expected the first message row to remain visible on the next page.").toBeVisible();
        });

        await test.step("Go back to previous page", async () => {
            await comms.clickPrevious();
            await expect(comms.pageNumber, `Expected the page indicator to return to Page 1 of ${first.total}.`).toContainText(`Page 1 of ${first.total}`);
            await expect(comms.previousButton, "Expected the Previous button to be disabled after returning to the first page.").toBeDisabled();
            expect((await comms.tableRows.first().innerText()).trim(), "Expected the first row on page one to match the row captured before pagination.").toBe(firstPageFirstRow);
        });
    });

    test("@owner,@receptionist,@doctor, Verify that Next button is disabled on the last page", async () => {
        const first = await comms.getPageNumbers();
        test.skip(first.total < 2, "Only one page of data available");

        for (let i = 1; i < first.total; i++) {
            await comms.clickNext();
        }
        await expect(comms.pageNumber, `Expected the page indicator to show Page ${first.total} of ${first.total}.`).toContainText(`Page ${first.total} of ${first.total}`);
        await expect(comms.nextButton, "Expected the Next button to be disabled on the last page.").toBeDisabled();
        await expect(comms.previousButton, "Expected the Previous button to be enabled on the last page.").toBeEnabled();
    });
    test("@owner,@receptionist,@doctor, Verify that Refresh button reloads the message list without breaking the page", async () => {
        await comms.clickRefresh();

        await expect(comms.pageHeading, "Expected the Communications heading to remain visible after Refresh.").toBeVisible();
        await expect(comms.tableRows.first(), "Expected message rows to remain visible after Refresh.").toBeVisible();
        for (const label of data.statLabels) {
            await expect(comms.statCard(label), `Expected the ${label} stat card to remain visible after Refresh.`).toBeVisible();
        }
    });

    test("@owner,@receptionist,@doctor, Verify that applied filters are retained after clicking Refresh", async () => {
        await comms.selectStatus("SENT");
        await comms.clickRefresh();

        await expect(comms.statusFilter, "Expected the Sent status filter to remain selected after Refresh.").toHaveValue("SENT");
        await expect
            .poll(async () => {
                const statuses = await comms.getColumnTexts(COL.STATUS);
                return statuses.length > 0 && statuses.every((s) => s === "Sent");
            }, "Expected refreshed results to continue showing only Sent messages.")
            .toBe(true);
    });
    test("@owner,@receptionist,@doctor, Verify that clicking Details on a message opens its details view", async () => {
        await comms.clickRowDetails(0);
        await expect(comms.detailsPanel, "Expected the communication Details panel to open after clicking Details.").toBeVisible();
    });
    test("@owner,@receptionist,@doctor, Verify that selecting each Status filter option shows only messages with that status", async () => {
        for (const option of testData.communications.statusFilters) {
            const exactStatus = new RegExp(`^\\s*${escapeRegex(option.label)}\\s*$`, "i");

            await test.step(`Select status "${option.label}" and verify only "${option.label}" messages are listed`, async () => {
                await comms.resetFilters();
                await comms.selectStatus(option.value);
                await expect(comms.statusFilter, `Expected the ${option.label} status filter value to be selected.`).toHaveValue(option.value);
                await expect(comms.statusFilter.locator("option:checked"), `Expected the checked filter option to display ${option.label}.`).toHaveText(option.label);

                const rowCount = await comms.getRowCount();
                if (rowCount === 0) {
                    test.info().annotations.push({
                        type: "info",
                        description: `No messages with status "${option.label}" in this environment`,
                    });
                    return;
                }
                await expect(comms.statusCells.first(), `Expected the first row to show ${option.label} status.`).toHaveText(exactStatus);
                await expect(comms.statusCells.filter({ hasNotText: exactStatus }), `Expected no rows to contain a status other than ${option.label}.`).toHaveCount(0);
                await expect(comms.statusCells, `Expected the Status column to contain ${rowCount} filtered rows.`).toHaveCount(rowCount);
            });
        }
    });


});