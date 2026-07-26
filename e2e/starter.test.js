describe('Role Registration Flow', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      launchArgs: {
        EXDevLauncherUrl: 'http://localhost:8081',
      },
    });
    await waitFor(element(by.id('home-screen'))).toBeVisible().withTimeout(60000);
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  // ── Home screen ──────────────────────────────────────────────────────────

  it('should show home screen with 3 role buttons', async () => {
    await expect(element(by.id('home-screen'))).toBeVisible();
    await expect(element(by.id('btn-doctor'))).toBeVisible();
    await expect(element(by.id('btn-patient'))).toBeVisible();
    await expect(element(by.id('btn-admin'))).toBeVisible();
  });

  // ── Doctor flow ───────────────────────────────────────────────────────────

  it('should open doctor form on Doctor button tap', async () => {
    await element(by.id('btn-doctor')).tap();
    await expect(element(by.id('doctor-form'))).toBeVisible();
  });

  it('should show error when doctor form submitted empty', async () => {
    await element(by.id('btn-doctor')).tap();
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('error-message'))).toBeVisible();
  });

  it('should navigate to success after valid doctor registration', async () => {
    await element(by.id('btn-doctor')).tap();
    await element(by.id('input-name')).typeText('Dr. John Smith');
    await element(by.id('input-specialty')).typeText('Cardiology');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('success-screen'))).toBeVisible();
    await expect(element(by.id('success-title'))).toBeVisible();
  });

  // ── Patient flow ──────────────────────────────────────────────────────────

  it('should open patient form on Patient button tap', async () => {
    await element(by.id('btn-patient')).tap();
    await expect(element(by.id('patient-form'))).toBeVisible();
  });

  it('should show error when patient form submitted empty', async () => {
    await element(by.id('btn-patient')).tap();
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('error-message'))).toBeVisible();
  });

  it('should show error when patient age is invalid', async () => {
    await element(by.id('btn-patient')).tap();
    await element(by.id('input-name')).typeText('Jane Doe');
    await element(by.id('input-age')).typeText('abc');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('error-message'))).toBeVisible();
  });

  it('should navigate to success after valid patient registration', async () => {
    await element(by.id('btn-patient')).tap();
    await element(by.id('input-name')).typeText('Jane Doe');
    await element(by.id('input-age')).typeText('30');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('success-screen'))).toBeVisible();
  });

  // ── Admin flow ────────────────────────────────────────────────────────────

  it('should open admin form on Admin button tap', async () => {
    await element(by.id('btn-admin')).tap();
    await expect(element(by.id('admin-form'))).toBeVisible();
  });

  it('should show error when admin password is too short', async () => {
    await element(by.id('btn-admin')).tap();
    await element(by.id('input-username')).typeText('admin_user');
    await element(by.id('input-password')).typeText('123');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('error-message'))).toBeVisible();
  });

  it('should navigate to success after valid admin registration', async () => {
    await element(by.id('btn-admin')).tap();
    await element(by.id('input-username')).typeText('admin_user');
    await element(by.id('input-password')).typeText('securepass');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('success-screen'))).toBeVisible();
  });

  // ── Success screen ────────────────────────────────────────────────────────

  it('should return to home screen from success screen', async () => {
    await element(by.id('btn-doctor')).tap();
    await element(by.id('input-name')).typeText('Dr. John Smith');
    await element(by.id('input-specialty')).typeText('Cardiology');
    await element(by.id('btn-submit')).tap();
    await expect(element(by.id('success-screen'))).toBeVisible();
    await element(by.id('btn-go-home')).tap();
    await expect(element(by.id('home-screen'))).toBeVisible();
  });
});
