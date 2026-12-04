import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import testData from "../test-data/test-data.json"
import dashboardData from "../test-data/test-data.json";

const data = dashboardData.dashboard;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const urlEndsWith = (path: string) => new RegExp(`${escapeRegex(path)}/?(\\?.*)?$`);
const exactText = (text: string) => new RegExp(`^\\s*${escapeRegex(text)}\\s*$`);


test.describe("Dashboard page", () => {
    let dashboardPage: DashboardPage;
    test.beforeEach(async ({ page }) => {
        await page.goto("/dashboard");
        dashboardPage = new DashboardPage(page);
        await expect(dashboardPage.summaryStrip, "Dashboard summary strip should be visible after opening the dashboard").toBeVisible();
        await expect(dashboardPage.summaryCells, "Dashboard should render its summary cards").not.toHaveCount(0);
        await page.waitForLoadState("networkidle");
    })
    test("IVY_Dash_1, IVY_Dash_2, IVY_Dash_3, IVY_Dash_4, IVY_Dash_5, IVY_Dash_6, Verify all dashboard tiles are displayed and function correctly", async ({ page }) => {
        const dashboardPage = new DashboardPage(page);
        await dashboardPage.waitForDashboard();
        await test.step("click on Patients tile", async () => {
            await dashboardPage.clickPatientsTile();
            page.waitForLoadState();
            await dashboardPage.expectToBeVisible(dashboardPage.patientsPageHeading);
            await page.goBack();

        })
        await test.step("click on Appointments tile", async () => {
            await dashboardPage.clickAppointmentTile();
            await dashboardPage.expectToBeVisible(dashboardPage.appointmentsPageHeading);
            await page.goBack();

        })
        await test.step("click on communications tile", async () => {
            await dashboardPage.clickCommunicationTile();
            await dashboardPage.expectToBeVisible(dashboardPage.communicationsPageHeading);
            await page.goBack();
        })
        await test.step("click on new patient button", async () => {
            await dashboardPage.clickNewPatientButton();
            await dashboardPage.expectToBeVisible(dashboardPage.patientRegistrationPageheading);
            await page.goBack();
        })
        await test.step("click on book appointment button", async () => {
            await dashboardPage.clickBookAppointmentButton();
            await dashboardPage.expectToBeVisible(dashboardPage.bookAppointmentPageheading);
            await page.goBack();
        })

        for (const clinic of testData.dashboard.clinics) {
            await test.step(`Select clinic: ${clinic}`, async () => {
                await dashboardPage.clickClinicsDropdown();
                await dashboardPage.selectClinic(clinic);
                const expectedWelcomeText = `Welcome to ${clinic}. Here's what you can do today.`;
                await expect(dashboardPage.welcomeText, `Expected the dashboard welcome message to show the selected clinic and the expected greeting text for ${clinic}.`).toHaveText(expectedWelcomeText);
            });
        }
    })
    test("@owner, Verify that the top bar and side navigation are displayed correctly on the dashboard", async () => {
        await test.step("Verify top bar branding, clinic selector and user details", async () => {
            await expect.soft(dashboardPage.brandLink, "Brand logo link should be visible in the top bar").toBeVisible();
            await expect.soft(dashboardPage.brandLink, "Brand logo link should point to the dashboard (/)").toHaveAttribute("href", "/");
            await expect.soft(dashboardPage.brandName, `Brand name should be "${data.brandName}"`).toHaveText(data.brandName);

            await expect.soft(dashboardPage.clinicSelector, "Clinic selector should be visible in the top bar").toBeVisible();

            await expect.soft(dashboardPage.whatsNewButton, "What's New button should be visible").toBeVisible();
            await expect.soft(dashboardPage.whatsNewButton, "What's New button should be enabled").toBeEnabled();
            await expect.soft(dashboardPage.notificationsButton, "Notifications button should be visible").toBeVisible();
            await expect.soft(dashboardPage.notificationsButton, "Notifications button should be enabled").toBeEnabled();

            const initials = data.userName
                .split(" ")
                .map((word) => word[0])
                .join("");
            await expect.soft(dashboardPage.userMenuButton, "User menu button should be visible").toBeVisible();
            await expect.soft(dashboardPage.userName, `Logged-in user name should be "${data.userName}"`).toHaveText(data.userName);
            await expect.soft(dashboardPage.userAvatar, `User avatar should show the initials "${initials}"`).toHaveText(initials);
        });

        await test.step("Verify main side navigation items, order, links and active state", async () => {
            const mainLinks = dashboardPage.sideNav.locator("ul").first().locator("a");
            await expect.soft(mainLinks, `Main navigation should contain ${data.sideNavMain.length} items`).toHaveCount(data.sideNavMain.length);

            for (const [index, item] of data.sideNavMain.entries()) {
                await expect.soft(dashboardPage.navLink(item.href), `Nav item "${item.label}" should be visible`).toBeVisible();
                await expect.soft(dashboardPage.navLabel(item.href), `Nav item #${index + 1} should be labelled "${item.label}"`).toHaveText(item.label);
                await expect.soft(mainLinks.nth(index), `Nav item "${item.label}" should be at position ${index + 1}`).toHaveAttribute("href", item.href);

                if (item.href === "/") {
                    await expect.soft(dashboardPage.navLink(item.href), "Dashboard nav item should be marked active on the dashboard").toHaveAttribute("aria-current", "page");
                } else {
                    await expect.soft(dashboardPage.navLink(item.href), `Nav item "${item.label}" should NOT be active on the dashboard`).not.toHaveAttribute("aria-current", "page");
                }
            }
        });

        await test.step("Verify admin side navigation section", async () => {
            await expect.soft(dashboardPage.adminSectionHeader, 'Side nav should have an "Admin" section header').toHaveText("Admin");

            const adminLinks = dashboardPage.sideNav.locator("ul").nth(1).locator("a");
            await expect.soft(adminLinks, `Admin navigation should contain ${data.sideNavAdmin.length} items`).toHaveCount(data.sideNavAdmin.length);

            for (const [index, item] of data.sideNavAdmin.entries()) {
                await expect.soft(dashboardPage.navLabel(item.href).last(), `Admin nav item #${index + 1} should be labelled "${item.label}"`).toHaveText(item.label);
                await expect.soft(adminLinks.nth(index), `Admin nav item "${item.label}" should link to ${item.href}`).toHaveAttribute("href", item.href);
            }
        });

        await test.step("Verify role indicator and version badge", async () => {
            await expect.soft(dashboardPage.roleLabel, `Role indicator should show "${data.role}"`).toHaveText(data.role);
            await expect.soft(dashboardPage.versionBadge, "Version badge should match the ClinicOS vX.Y.Z format").toHaveText(new RegExp(data.versionPattern));
            await expect.soft(dashboardPage.versionBadge, `Version badge should link to ${data.versionHref}`).toHaveAttribute("href", data.versionHref);
        });
    });
    test("@owner, Verify that the quick action buttons work on the dashboard", async ({ page }) => {
        await test.step("Verify each quick action is visible, links correctly and navigates", async () => {
            for (const action of data.quickActions) {
                const link = page.getByRole("link", { name: action.name, exact: true });

                await expect.soft(link, `Quick action "${action.name}" should be visible`).toBeVisible();
                await expect.soft(link, `Quick action "${action.name}" should link to ${action.href}`).toHaveAttribute("href", action.href);

                await link.click();
                await expect.soft(page, `Clicking "${action.name}" should navigate to ${action.href}`).toHaveURL(urlEndsWith(action.href));

                await page.goBack();
                await expect.soft(dashboardPage.summaryStrip, `Going back from "${action.name}" should return to the dashboard`).toBeVisible();
            }
        });
    });

    test("@owner, Verify that the clinic banner section is displayed with its content and Add banner action", async () => {
        await test.step("Verify banner container and clinic kicker", async () => {
            await expect.soft(dashboardPage.banner, "Banner section should be visible on the dashboard").toBeVisible();
        });

        await test.step("Verify banner title and note are not empty", async () => {
            await expect.soft(dashboardPage.bannerTitle, "Banner title should be visible").toBeVisible();
            await expect.soft(dashboardPage.bannerTitle, "Banner title should not be empty").toHaveText(/\S+/);
            await expect.soft(dashboardPage.bannerNote, "Banner note should be visible").toBeVisible();
            await expect.soft(dashboardPage.bannerNote, "Banner note should not be empty").toHaveText(/\S+/);
        });

        await test.step("Verify Add banner button", async () => {
            await expect.soft(dashboardPage.addBannerButton, `"${data.banner.addButton}" button should be visible for the Owner`).toBeVisible();
            await expect.soft(dashboardPage.addBannerButton, `"${data.banner.addButton}" button should be enabled for the Owner`).toBeEnabled();
        });
    });
    test("@owner, Verify that all summary cards show correct labels, values, details and navigate to their pages", async ({ page }) => {
        await test.step("Verify summary strip has all cards in the expected order", async () => {
            await expect.soft(dashboardPage.summaryStrip, "Summary strip should be visible").toBeVisible();
            await expect.soft(dashboardPage.summaryCells, `Summary strip should contain ${data.summaryCards.length} cards`).toHaveCount(data.summaryCards.length);
        });

        await test.step("Verify content of every summary card", async () => {
            for (const [index, card] of data.summaryCards.entries()) {
                const cell = dashboardPage.summaryCells.nth(index);

                await expect.soft(cell, `Summary card "${card.label}" should be visible`).toBeVisible();
                await expect.soft(cell, `Summary card #${index + 1} should link to ${card.href}`).toHaveAttribute("href", card.href);
                await expect.soft(dashboardPage.summaryLabel(index), `Summary card #${index + 1} should be labelled "${card.label}"`).toContainText(card.label);
                await expect.soft(dashboardPage.summaryArrow(index), `Summary card "${card.label}" should show the → arrow`).toHaveText("→");
                await expect.soft(dashboardPage.summaryValue(index), `"${card.label}" value should match ${card.valuePattern}`).toHaveText(new RegExp(card.valuePattern));
            }
        });

        await test.step("Verify clicking each summary card navigates to its page", async () => {
            for (const card of data.summaryCards) {
                await dashboardPage.summaryCells.filter({ hasText: card.label }).click();
                await expect.soft(page, `Clicking "${card.label}" card should navigate to ${card.href}`).toHaveURL(urlEndsWith(card.href));

                await page.goBack();
                await expect.soft(dashboardPage.summaryStrip, `Going back from "${card.label}" should return to the dashboard`).toBeVisible();
                await expect.soft(dashboardPage.summaryCells, "Summary cards should be shown again after returning").toHaveCount(data.summaryCards.length);
            }
        });
    });

    test("@owner, Verify that the Next up today panel, its tabs and counts are consistent with the appointments summary", async ({ page }) => {
        await test.step("Verify panel title, link and tabs", async () => {
            await expect.soft(dashboardPage.nextUpPanel, "Next up today panel should be visible").toBeVisible();
            await expect.soft(dashboardPage.nextUpTitle, `Panel title should be "${data.nextUp.title}"`).toBeVisible();
            await expect.soft(dashboardPage.allAppointmentsLink, "All appointments link should be visible").toBeVisible();
            await expect.soft(dashboardPage.allAppointmentsLink, `All appointments link should point to ${data.nextUp.allAppointmentsLink.href}`).toHaveAttribute("href", data.nextUp.allAppointmentsLink.href);

            await expect.soft(dashboardPage.nextUpTabs, `Panel should have ${data.nextUp.tabs.length} tabs`).toHaveCount(data.nextUp.tabs.length);
            for (const [index, name] of data.nextUp.tabs.entries()) {
                await expect.soft(dashboardPage.nextUpTabs.nth(index), `Tab #${index + 1} should read "${name} (<count>)"`).toHaveText(new RegExp(`^${escapeRegex(name)} \\(\\d+\\)$`));
            }
        });

        await test.step("Verify default tab and tab switching", async () => {
            await expect.soft(dashboardPage.tab("All"), "All tab should be selected by default").toHaveAttribute("aria-selected", "true");
            await expect.soft(dashboardPage.tab("Upcoming"), "Upcoming tab should not be selected by default").toHaveAttribute("aria-selected", "false");
            await expect.soft(dashboardPage.tab("Completed"), "Completed tab should not be selected by default").toHaveAttribute("aria-selected", "false");

            for (const name of ["Upcoming", "Completed", "All"]) {
                await dashboardPage.tab(name).click();
                await expect.soft(dashboardPage.tab(name), `"${name}" tab should be selected after clicking it`).toHaveAttribute("aria-selected", "true");
                for (const other of data.nextUp.tabs.filter((t) => t !== name)) {
                    await expect.soft(dashboardPage.tab(other), `"${other}" tab should be deselected when "${name}" is selected`).toHaveAttribute("aria-selected", "false");
                }
            }
        });

        await test.step("Verify tab counts match the Appointments today summary card", async () => {
            const all = await dashboardPage.getTabCount("All");
            const upcoming = await dashboardPage.getTabCount("Upcoming");
            const completed = await dashboardPage.getTabCount("Completed");

            const summaryValue = Number(await dashboardPage.getSummaryValueText(0));
            const summarySub = await dashboardPage.getSummarySubText(0);
            const summaryUpcoming = Number(summarySub.match(/(\d+) upcoming/)?.[1]);
            const summaryCompleted = Number(summarySub.match(/(\d+) completed/)?.[1]);

            expect.soft(all, "All tab count should equal the 'Appointments today' value").toBe(summaryValue);
            expect.soft(upcoming, "Upcoming tab count should equal the upcoming count in the summary card").toBe(summaryUpcoming);
            expect.soft(completed, "Completed tab count should equal the completed count in the summary card").toBe(summaryCompleted);
            expect.soft(all, "All count should be at least upcoming + completed").toBeGreaterThanOrEqual(upcoming + completed);
        });

        await test.step("Verify empty state or list depending on appointments", async () => {
            const all = await dashboardPage.getTabCount("All");

            if (all === 0) {
                await expect.soft(dashboardPage.emptyQueue, "Empty state should be shown when there are no appointments today").toBeVisible();
                await expect.soft(dashboardPage.emptyQueue, `Empty state should say "${data.nextUp.emptyMessage}"`).toContainText(data.nextUp.emptyMessage);
                await expect.soft(dashboardPage.bookAppointmentEmptyLink, "Book an appointment link should be shown in the empty state").toBeVisible();
                await expect.soft(dashboardPage.bookAppointmentEmptyLink, `Book an appointment link should point to ${data.nextUp.bookAppointmentLink.href}`).toHaveAttribute("href", data.nextUp.bookAppointmentLink.href);

                await dashboardPage.bookAppointmentEmptyLink.click();
                await expect.soft(page, "Book an appointment link should open the new appointment page").toHaveURL(urlEndsWith(data.nextUp.bookAppointmentLink.href));
                await page.goBack();
                await expect.soft(dashboardPage.summaryStrip, "Going back should return to the dashboard").toBeVisible();
            } else {
                await expect.soft(dashboardPage.emptyQueue, "Empty state should NOT be shown when appointments exist today").toBeHidden();
            }
        });

        await test.step("Verify All appointments link navigates to the appointments page", async () => {
            await dashboardPage.allAppointmentsLink.click();
            await expect.soft(page, "All appointments link should open the appointments page").toHaveURL(urlEndsWith(data.nextUp.allAppointmentsLink.href));
        });
    });
    test("@owner, Verify that every workspace shortcut shows correct details, matches the summary counts and navigates", async ({ page }) => {
        await test.step("Verify workspaces panel and row count", async () => {
            await expect.soft(dashboardPage.workspacesPanel, "Workspaces panel should be visible").toBeVisible();
            await expect.soft(dashboardPage.workspacesTitle, `Panel title should be "${data.workspacesTitle}"`).toBeVisible();
            await expect.soft(dashboardPage.workspaceRows, `Workspaces panel should list ${data.workspaces.length} shortcuts`).toHaveCount(data.workspaces.length);
        });

        await test.step("Verify name, description, link and chevron of every workspace", async () => {
            for (const [index, ws] of data.workspaces.entries()) {
                await expect.soft(dashboardPage.workspaceRows.nth(index), `Workspace "${ws.name}" should be visible`).toBeVisible();
                await expect.soft(dashboardPage.workspaceName(index), `Workspace #${index + 1} should be named "${ws.name}"`).toHaveText(exactText(ws.name));
                await expect.soft(dashboardPage.workspaceRows.nth(index), `Workspace "${ws.name}" should link to ${ws.href}`).toHaveAttribute("href", ws.href);
                await expect.soft(dashboardPage.workspaceChevron(index), `Workspace "${ws.name}" should show the › chevron`).toHaveText("›");
            }
        });
        await test.step("Verify workspace counts match the summary cards", async () => {
            const indexOf = (name: string) => data.workspaces.findIndex((w) => w.name === name);
            const summaryIndexOf = (label: string) => data.summaryCards.findIndex((c) => c.label === label);
            const followSummarySub = await dashboardPage.getSummarySubText(summaryIndexOf("Follow-ups due"));
            const followWorkspaceSub = await dashboardPage.getWorkspaceSubText(indexOf("Follow-ups"));
            const overdueSummary = Number(followSummarySub.match(/(\d+) overdue/)?.[1] ?? 0);
            const overdueWorkspace = Number(followWorkspaceSub.match(/(\d+) overdue/)?.[1] ?? 0);
            expect.soft(overdueWorkspace, "Overdue follow-ups in Workspaces should equal the overdue count in the summary card").toBe(overdueSummary);

            // Collections: receipts today and draft bills
            const collectedSub = await dashboardPage.getSummarySubText(summaryIndexOf("Collected today"));
            const draftValue = Number(await dashboardPage.getSummaryValueText(summaryIndexOf("Open draft bills")));
            const collectionsSub = await dashboardPage.getWorkspaceSubText(indexOf("Collections & POS"));
            const receiptsSummary = Number(collectedSub.match(/(\d+) receipts?/)?.[1]);
            const receiptsWorkspace = Number(collectionsSub.match(/(\d+) receipts?/)?.[1]);
            const draftsWorkspace = Number(collectionsSub.match(/(\d+) draft bills?/)?.[1]);
            expect.soft(receiptsWorkspace, "Receipts today in Workspaces should equal the receipts count in the summary card").toBe(receiptsSummary);
            expect.soft(draftsWorkspace, "Draft bills in Workspaces should equal the 'Open draft bills' value in the summary card").toBe(draftValue);
        });

        await test.step("Verify clicking each workspace navigates to its page", async () => {
            for (const ws of data.workspaces) {
                await dashboardPage.workspaceRows.filter({ hasText: ws.name }).click();
                await expect.soft(page, `Clicking workspace "${ws.name}" should navigate to ${ws.href}`).toHaveURL(urlEndsWith(ws.href));

                await page.goBack();
                await expect.soft(dashboardPage.summaryStrip, `Going back from "${ws.name}" should return to the dashboard`).toBeVisible();
                await expect.soft(dashboardPage.workspaceRows, "Workspace shortcuts should be shown again after returning").toHaveCount(data.workspaces.length);
            }
        });
    });
    test("@owner, Verify Notifications button is clickable without breaking the dashboard", async () => {

        await test.step("Verify Notifications button is clickable without breaking the dashboard", async () => {
            await dashboardPage.notificationsButton.click();
            await expect.soft(dashboardPage.summaryStrip, "Dashboard should still be displayed after opening notifications").toBeVisible();
        });
    });
    test("@owner, Verify that every side navigation item opens its page and becomes the active menu item", async ({ page }) => {
        const allItems = [...data.sideNavMain, ...data.sideNavAdmin];

        for (const item of allItems) {
            await test.step(`Open "${item.label}" from the side navigation`, async () => {
                await dashboardPage.openDashboard();

                await dashboardPage.navLink(item.href).click();
                await expect.soft(page, `Clicking "${item.label}" should navigate to ${item.href}`).toHaveURL(urlEndsWith(item.href));
                await expect.soft(dashboardPage.navLink(item.href), `"${item.label}" should be marked active after navigating to it`).toHaveAttribute("aria-current", "page");
                await expect.soft(dashboardPage.sideNav, "Side navigation should remain visible on every page").toBeVisible();
            });
        }
    });

});
