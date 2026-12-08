const appointmentEvents = require('../events/appointmentEvents');

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

appointmentEvents.on('appointment-booked', async (appointment) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`);
    await wait(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()}`);
  } catch (error) {
    console.error('[REMINDER] failed', error);
  }
});
