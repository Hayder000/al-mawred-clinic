import { expect, test } from '@playwright/test';

test.describe('Core bilingual clinic flows', () => {
  test('1-3: patient books, staff approves live across tabs, and patient reschedules', async ({
    context,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chrome', 'Multi-tab E2E runs on Desktop Chrome');

    const patientPage = await context.newPage();
    await patientPage.goto('/ar/book/');

    // Step 1: Choose Internal Medicine
    await patientPage.getByRole('button', { name: /الطب الباطني/ }).click();
    await patientPage.getByRole('button', { name: 'التالي', exact: true }).click();

    // Step 2: Choose Dr. Tareq
    await patientPage.getByRole('button', { name: /د\. طارق الحسن/ }).click();
    await patientPage.getByRole('button', { name: 'التالي', exact: true }).click();

    // Step 3: Pick an available day/slot (if today has none, click Jump to next available)
    const jumpBtn = patientPage.getByRole('button', { name: 'الانتقال إلى أقرب موعد' });
    if (await jumpBtn.isVisible()) {
      await jumpBtn.click();
    } else {
      const slotButtons = patientPage.locator('button[aria-pressed]').filter({ hasText: /:/ });
      if ((await slotButtons.count()) === 0) {
        const availableDayBtn = patientPage
          .locator('.grid.grid-cols-7 button:not([disabled])')
          .filter({ has: patientPage.locator('span.bg-pine') })
          .first();
        await availableDayBtn.click();
      }
      const firstSlot = patientPage
        .locator('button[aria-pressed]')
        .filter({ hasText: /:/ })
        .first();
      await firstSlot.click();
    }
    await patientPage.getByRole('button', { name: 'التالي', exact: true }).click();

    // Step 4: Patient details
    await patientPage.getByLabel('الاسم الكامل').fill('نديم الحوراني');
    await patientPage.getByLabel('رقم الهاتف الأردني').fill('+962 79 000 0999');
    await patientPage.getByLabel('سبب الزيارة باختصار').fill('فحص دوري لضغط الدم');
    await patientPage.getByRole('button', { name: 'التالي', exact: true }).click();

    // Step 5: Review & submit
    await patientPage.getByRole('button', { name: 'إرسال طلب الحجز' }).click();

    const refCodeLocator = patientPage.locator('p[dir="ltr"]', { hasText: /^MW-\d{4}$/ });
    await expect(refCodeLocator).toBeVisible();
    const referenceCode = (await refCodeLocator.textContent())!.trim();

    // (2) Open staff dashboard in a second tab in the same browser context
    const staffPage = await context.newPage();
    await staffPage.goto('/ar/staff/');
    await staffPage.getByLabel('رمز الدخول (4 أرقام)').fill('2468');
    await staffPage.getByRole('button', { name: 'فتح لوحة الاستقبال' }).click();

    // Switch to Inbox tab and verify the patient's booking appears
    await staffPage.getByRole('tab', { name: /الطلبات الواردة/ }).click();
    const requestItem = staffPage.locator('li', { hasText: referenceCode });
    await expect(requestItem).toBeVisible();

    // Approve it
    await requestItem.getByRole('button', { name: 'موافقة وتأكيد' }).click();
    await expect(staffPage.locator('li', { hasText: referenceCode })).toHaveCount(0);

    // (3) Patient looks up booking on /ar/manage, verifies Confirmed status, and reschedules
    await patientPage.goto('/ar/manage/');
    await patientPage.getByLabel('رمز المرجع').fill(referenceCode);
    await patientPage.getByLabel('رقم الهاتف المسجل').fill('0790000999');
    await patientPage.getByRole('button', { name: 'بحث عن الموعد' }).click();

    await expect(patientPage.getByText('مؤكد', { exact: true })).toBeVisible();
    await patientPage.getByRole('button', { name: 'تغيير الموعد' }).click();

    const dialog = patientPage.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // Pick a different available slot inside the reschedule dialog
    const dialogSlots = dialog.locator('button[aria-pressed]').filter({ hasText: /:/ });
    if ((await dialogSlots.count()) > 1) {
      await dialogSlots.nth(1).click();
    } else if ((await dialogSlots.count()) === 1) {
      await dialogSlots.first().click();
    } else {
      const dialogDay = dialog
        .locator('.grid.grid-cols-7 button:not([disabled])')
        .filter({ has: dialog.locator('span.bg-pine') })
        .nth(1);
      await dialogDay.click();
      await dialog.locator('button[aria-pressed]').filter({ hasText: /:/ }).first().click();
    }

    await dialog.getByRole('button', { name: 'تأكيد الموعد الجديد' }).click();
    await expect(patientPage.getByText('تم تحديث موعدك بنجاح.')).toBeVisible();
  });

  test('4: language switch preserves route and updates html lang/dir', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'Desktop Chrome',
      'Language switch check runs on Desktop Chrome',
    );

    await page.goto('/ar/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.getByRole('button', { name: 'التبديل إلى اللغة الإنجليزية' }).click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: 'Switch language to Arabic' }).click();
    await expect(page).toHaveURL(/\/ar\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('5: staff can cancel a confirmed appointment from Patients tab and Reschedule dialog', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'Desktop Chrome', 'Staff desk E2E runs on Desktop Chrome');

    await page.goto('/en/staff/');
    await page.getByLabel('4-digit PIN').fill('2468');
    await page.getByRole('button', { name: 'Unlock desk' }).click();

    // Verify Calendar week view has both Reschedule and Cancel on a confirmed booking
    await page.getByRole('tab', { name: 'Calendar' }).click();
    const mw1042Card = page
      .locator('li', { hasText: 'Dr. Tareq Al-Hassan' })
      .filter({
        hasText: 'Confirmed',
      })
      .first();
    await expect(mw1042Card.getByRole('button', { name: 'Reschedule' })).toBeVisible();
    await expect(mw1042Card.getByRole('button', { name: 'Cancel' })).toBeVisible();

    // Switch to Patients tab, inspect visit history, click Reschedule -> Cancel appointment inside dialog
    await page.getByRole('tab', { name: 'Patients' }).click();
    const historyItem = page.locator('li', { hasText: 'MW-1042' });
    await expect(historyItem).toBeVisible();
    await historyItem.getByRole('button', { name: 'Reschedule' }).click();

    const rescheduleDialog = page.getByRole('dialog');
    await expect(rescheduleDialog).toBeVisible();
    await rescheduleDialog.getByRole('button', { name: 'Cancel appointment' }).click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await confirmDialog.getByRole('button', { name: 'Yes, cancel' }).click();

    await expect(historyItem.getByText('Cancelled')).toBeVisible();
  });
});
