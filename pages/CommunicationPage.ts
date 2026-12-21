import { Page, Locator, expect } from "@playwright/test";

/**
 * Column indexes of the Communications table
 * Recipient | Event | Source | Status | Time | Actions
 */
export const COL = {
    RECIPIENT: 0,
    EVENT: 1,
    SOURCE: 2,
    STATUS: 3,
    TIME: 4,
    ACTIONS: 5,
} as const;

export class CommunicationsPage {
    readonly page: Page;

    // Header / navigation
    readonly sideNavLink: Locator;
    readonly pageHeading: Locator;
    readonly pageSubtitle: Locator;
    readonly refreshButton: Locator;

    // Table
    readonly table: Locator;
    readonly tableHeaders: Locator;

    // Pagination
    readonly paginationInfo: Locator;
    readonly pageNumber: Locator;
    readonly previousButton: Locator;
    readonly nextButton: Locator;
    readonly detailsPanel: Locator;

    readonly statusFilter: Locator;
    readonly eventFilter: Locator;
    readonly tableRows: Locator;
    readonly statusCells: Locator;

    constructor(page: Page) {
        this.page = page;

        this.sideNavLink = page.getByRole("link", { name: "Communications" });
        this.pageHeading = page.getByRole("heading", { name: "Communications", level: 1 });
        this.pageSubtitle = page.getByText("WhatsApp message activity and delivery status");
        this.refreshButton = page.getByRole("button", { name: "Refresh" });

        this.statusFilter = page.locator("select").filter({
            has: page.locator("option", { hasText: "All Status" }),
        });
        this.eventFilter = page.locator("select").filter({
            has: page.locator("option", { hasText: "All Events" }),
        });

        this.table = page.locator("table");
        this.tableHeaders = this.table.locator("thead th");
        this.tableRows = this.table.locator("tbody tr");

        this.paginationInfo = page.locator('[class*="_paginationInfo_"]');
        this.pageNumber = page.locator('[class*="_pageNumber_"]');
        this.previousButton = page.getByRole("button", { name: "Previous" });
        this.nextButton = page.getByRole("button", { name: "Next" });

        this.detailsPanel = page
            .locator('[role="dialog"], [class*="modal"], [class*="Modal"], [class*="drawer"], [class*="Drawer"]')
            .first();

        this.pageHeading = page.getByRole("heading", { name: "Communications", level: 1 });

        this.statusFilter = page.locator("select").filter({
            has: page.locator("option", { hasText: "All Status" }),
        });
        this.eventFilter = page.locator("select").filter({
            has: page.locator("option", { hasText: "All Events" }),
        });

        this.tableRows = page.locator("table tbody tr");
        this.statusCells = this.tableRows.locator("td:nth-child(4)");



    }

    // ---------- Navigation ----------

    async clickSideNavCommunications() {
        await this.sideNavLink.click();
    }

    async waitForTableLoaded() {
        await expect(this.pageHeading).toBeVisible();
        await expect(this.tableRows.first()).toBeVisible({ timeout: 15000 });
    }

    // ---------- Stats ----------
    statCard(label: string): Locator {
        return this.page
            .locator('[class*="_statCard_"]')
            .filter({ has: this.page.getByText(label, { exact: true }) });
    }

    async getStatValue(label: string): Promise<number> {
        const text = (await this.statCard(label).locator('[class*="_statValue_"]').innerText()).trim();
        return Number(text.replace(/,/g, ""));
    }

    // ---------- Filters ----------


    async getSelectOptionLabels(select: Locator): Promise<string[]> {
        const labels = await select.locator("option").allInnerTexts();
        return labels.map((l) => l.trim());
    }
    async getTableHeaderTexts(): Promise<string[]> {
        return (await this.tableHeaders.allInnerTexts()).map((t) => t.trim());
    }

   async getColumnTexts(colIndex: number): Promise<string[]> {
    const texts = await this.tableRows.evaluateAll(
        (rows, idx) =>
            rows.map((r) => r.querySelectorAll("td")[idx]?.textContent?.trim() ?? ""),
        colIndex
    );

    return texts;
}

    rowDetailsButton(rowIndex: number): Locator {
        return this.tableRows.nth(rowIndex).getByRole("button", { name: "Details" });
    }

    async clickRowDetails(rowIndex = 0) {
        await this.rowDetailsButton(rowIndex).click();
    }

    rowsWithStatus(status: string): Locator {
        return this.tableRows.filter({
            has: this.page.locator("td").nth(COL.STATUS).getByText(status, { exact: true }),
        });
    }

    // ---------- Pagination ----------
    async getPaginationInfo(): Promise<{ shown: number; total: number }> {
        const text = (await this.paginationInfo.innerText()).trim();
        const m = text.match(/Showing\s+(\d+)\s+of\s+(\d+)\s+entries/i);
        if (!m) throw new Error(`Unexpected pagination info text: "${text}"`);
        return { shown: Number(m[1]), total: Number(m[2]) };
    }

    async getPageNumbers(): Promise<{ current: number; total: number }> {
        const text = (await this.pageNumber.innerText()).trim();
        const m = text.match(/Page\s+(\d+)\s+of\s+(\d+)/i);
        if (!m) throw new Error(`Unexpected page number text: "${text}"`);
        return { current: Number(m[1]), total: Number(m[2]) };
    }

    async clickNext() {
        await this.nextButton.click();
        await this.page.waitForLoadState("networkidle");
    }

    async clickPrevious() {
        await this.previousButton.click();
        await this.page.waitForLoadState("networkidle");
    }

    // ---------- Actions ----------
    async clickRefresh() {
        await this.refreshButton.click();
        await this.page.waitForLoadState("networkidle");
    }
    async open() {
        await this.page.goto("/communications");
        await expect(this.pageHeading).toBeVisible();
        await expect(this.tableRows.first()).toBeVisible({ timeout: 15000 });
    }

    async selectStatus(value: string) {
        await this.statusFilter.selectOption(value);
        await this.page.waitForLoadState("networkidle");
    }

    async selectEvent(value: string) {
        await this.eventFilter.selectOption(value);
        await this.page.waitForLoadState("networkidle");
    }

    async resetFilters() {
        await this.statusFilter.selectOption("");
        await this.eventFilter.selectOption("");
        await this.page.waitForLoadState("networkidle");
    }

    async getRowCount(): Promise<number> {
        return this.tableRows.count();
    }

}