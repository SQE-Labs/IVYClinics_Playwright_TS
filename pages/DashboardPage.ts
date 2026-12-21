import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class DashboardPage extends BasePage {
  private readonly greetingHeading: Locator;
  readonly patientsTile: Locator;
  readonly appointmentsTile: Locator;
  readonly communicationTile: Locator;
  readonly newPatientButton: Locator;
  readonly bookAppointmentButton: Locator;
  readonly clinicsDropdown: Locator;
  readonly selectClinicOption: Function;
  readonly welcomeText: Locator;
  readonly patientsPageHeading: Locator;
  readonly appointmentsPageHeading: Locator;
  readonly communicationsPageHeading: Locator;
  readonly patientRegistrationPageheading: Locator;
  readonly bookAppointmentPageheading: Locator;

  // ======================= ADDED: Top bar =======================
  readonly topBar: Locator;
  readonly brandLink: Locator;
  readonly brandName: Locator;
  readonly clinicSelector: Locator;
  readonly clinicName: Locator;
  readonly whatsNewButton: Locator;
  readonly notificationsButton: Locator;
  readonly userMenuButton: Locator;
  readonly userAvatar: Locator;
  readonly userName: Locator;

  // ======================= ADDED: Side nav =======================
  readonly sideNav: Locator;
  readonly adminSectionHeader: Locator;
  readonly roleLabel: Locator;
  readonly versionBadge: Locator;

  // ======================= ADDED: Banner =======================
  readonly banner: Locator;
  readonly bannerKicker: Locator;
  readonly bannerTitle: Locator;
  readonly bannerNote: Locator;
  readonly addBannerButton: Locator;

  // ======================= ADDED: Summary strip =======================
  readonly summaryStrip: Locator;
  readonly summaryCells: Locator;

  // ======================= ADDED: Next up today =======================
  readonly nextUpPanel: Locator;
  readonly nextUpTitle: Locator;
  readonly nextUpTabs: Locator;
  readonly emptyQueue: Locator;
  readonly allAppointmentsLink: Locator;
  readonly bookAppointmentEmptyLink: Locator;

  // ======================= ADDED: Workspaces =======================
  readonly workspacesPanel: Locator;
  readonly workspacesTitle: Locator;
  readonly workspaceRows: Locator;

  constructor(page: Page) {
    super(page);
    this.greetingHeading = page.getByRole('heading', {
      name: /^Good (morning|afternoon|evening), Demo$/,
    });

    this.patientsTile = page.getByRole('heading', { name: 'Patients' });

    this.appointmentsTile = page.getByRole('heading', { name: 'Appointments' })

    this.communicationTile = page.getByRole('heading', { name: 'communications' })

    this.newPatientButton = page.getByRole('link', { name: 'New Patient' })

    this.bookAppointmentButton = page.getByRole('link', { name: 'Book Appointment' })

    this.clinicsDropdown = page.locator("(//header)[1]/div[2]")

    this.selectClinicOption = (clinicName: string) => page.getByRole('option', { name: clinicName })

    this.welcomeText = page.getByText(/Welcome to/i)

    this.patientsPageHeading = page.getByRole('heading', { name: 'patients' })

    this.appointmentsPageHeading = page.getByRole('heading', { name: 'Appointments' })

    this.communicationsPageHeading = page.getByRole('heading', { name: 'Communications' })

    this.patientRegistrationPageheading = page.getByRole('heading', { name: 'Patient Registration' })

    this.bookAppointmentPageheading = page.getByRole('heading', { name: 'Book Appointment' })

    // ======================= ADDED: Top bar =======================
    this.topBar = page.locator('header').first();
    this.brandLink = this.topBar.locator('a[href="/"]').first();
    this.brandName = this.topBar.locator('[class*="_brandName_"]');
    this.clinicSelector = this.topBar.locator('button[aria-haspopup="listbox"]');
    this.clinicName = this.topBar.locator('[class*="_clinicName_"]');
    this.whatsNewButton = this.topBar.getByRole('button', { name: /What.s New/ });
    this.notificationsButton = this.topBar.getByRole('button', { name: 'Notifications' });
    this.userMenuButton = this.topBar.locator('button[class*="_userButton_"]');
    this.userAvatar = this.topBar.locator('[class*="_avatar_"]');
    this.userName = this.topBar.locator('[class*="_userName_"]');

    // ======================= ADDED: Side nav =======================
    this.sideNav = page.locator('nav[class*="_sideNav_"]');
    this.adminSectionHeader = this.sideNav.locator('[class*="_sectionHeader_"]');
    this.roleLabel = this.sideNav.locator('[class*="_roleLabel_"]');
    this.versionBadge = this.sideNav.locator('[class*="_versionBadge_"]');

    // ======================= ADDED: Banner =======================
    this.banner = page.locator('section[class*="_banner_"]');
    this.bannerKicker = this.banner.locator('[class*="_kicker_"]');
    this.bannerTitle = this.banner.locator('h2');
    this.bannerNote = this.banner.locator('[class*="_note_"]');
    this.addBannerButton = this.banner.getByRole('button', { name: 'Add banner' });

    // ======================= ADDED: Summary strip =======================
    this.summaryStrip = page.locator('section[class*="_summaryStrip_"]');
    this.summaryCells = this.summaryStrip.locator('[class*="_summaryCell_"]');

    // ======================= ADDED: Next up today =======================
    this.nextUpPanel = page
      .locator('[class*="_panel_"]')
      .filter({ has: page.getByRole('heading', { name: 'Next up today' }) });
    this.nextUpTitle = this.nextUpPanel.getByRole('heading', { name: 'Next up today' });
    this.nextUpTabs = this.nextUpPanel.getByRole('tab');
    this.emptyQueue = this.nextUpPanel.locator('[class*="_emptyQueue_"]');
    this.allAppointmentsLink = this.nextUpPanel.getByRole('link', { name: 'All appointments →' });
    this.bookAppointmentEmptyLink = this.emptyQueue.getByRole('link', { name: 'Book an appointment →' });

    // ======================= ADDED: Workspaces =======================
    this.workspacesPanel = page
      .locator('[class*="_panel_"]')
      .filter({ has: page.getByRole('heading', { name: 'Workspaces' }) });
    this.workspacesTitle = this.workspacesPanel.getByRole('heading', { name: 'Workspaces' });
    this.workspaceRows = this.workspacesPanel.locator('[class*="_workspaceRow_"]');
  }

  async verifyGreetingVisible() {
    await this.expectToBeVisible(this.greetingHeading);
  }

  async waitForDashboard() {
    await this.waitForElement(this.greetingHeading);
  }

  async clickPatientsTile() {
    await this.click(this.patientsTile);

  }
  async clickAppointmentTile() {
    await this.click(this.appointmentsTile);
  }
  async clickCommunicationTile() {
    await this.click(this.communicationTile);
  }
  async clickNewPatientButton() {
    await this.click(this.newPatientButton);
  }
  async clickBookAppointmentButton() {
    await this.click(this.bookAppointmentButton);
  }
  async clickClinicsDropdown() {
    await this.waitForElement(this.clinicsDropdown);
    await this.click(this.clinicsDropdown);
  }
  async selectClinic(clinicName: string) {
    await this.click(this.selectClinicOption(clinicName));
  }

  // =====================================================================
  // ADDED METHODS
  // =====================================================================

  // ---------- Navigation ----------
  async openDashboard() {
    await this.page.goto('/');
    await expect(this.summaryStrip, 'Dashboard summary strip should be visible after opening the dashboard').toBeVisible();
    await expect(this.summaryCells, 'Dashboard should render its summary cards').not.toHaveCount(0);
    await this.page.waitForLoadState('networkidle');
  }

  navLink(href: string): Locator {
    return this.sideNav.locator(`a[href="${href}"]`);
  }

  navLabel(href: string): Locator {
    return this.navLink(href).locator('[class*="_navLabel_"]');
  }

  // ---------- Summary strip ----------
  summaryLabel(index: number): Locator {
    return this.summaryCells.nth(index).locator('[class*="_summaryLabel_"]');
  }

  summaryValue(index: number): Locator {
    return this.summaryCells.nth(index).locator('[class*="_summaryValue_"]');
  }

  summarySub(index: number): Locator {
    return this.summaryCells.nth(index).locator('[class*="_summarySub_"]');
  }

  summaryArrow(index: number): Locator {
    return this.summaryCells.nth(index).locator('[class*="_summaryArrow_"]');
  }

  async getSummaryValueText(index: number): Promise<string> {
    return (await this.summaryValue(index).innerText()).trim();
  }

  async getSummarySubText(index: number): Promise<string> {
    return (await this.summarySub(index).innerText()).trim();
  }

  // ---------- Next up today ----------
  tab(name: string): Locator {
    return this.nextUpPanel.getByRole('tab', { name: new RegExp(`^${name}\\b`) });
  }

  async getTabCount(name: string): Promise<number> {
    const text = (await this.tab(name).innerText()).trim();
    const match = text.match(/\((\d+)\)/);
    if (!match) throw new Error(`Tab "${name}" has no count in its label: "${text}"`);
    return Number(match[1]);
  }

  // ---------- Workspaces ----------
  workspaceName(index: number): Locator {
    return this.workspaceRows.nth(index).locator('[class*="_wsName_"]');
  }

  workspaceSub(index: number): Locator {
    return this.workspaceRows.nth(index).locator('[class*="_wsSub_"]');
  }

  workspaceChevron(index: number): Locator {
    return this.workspaceRows.nth(index).locator('[class*="_wsChevron_"]');
  }

  async getWorkspaceSubText(index: number): Promise<string> {
    return (await this.workspaceSub(index).innerText()).trim();
  }
}