import type { WaitlistSend } from "../pricing/waitlist-form";

/** The one send function of every compact footer form (MKT-R7.2, MKT-P18): the same server function as /pricing.
 *  The server function stub loads on the first send, not with the page (review R-6). */
export const waitlistSend: WaitlistSend = async (input) => {
  const { submitWaitlist } = await import("../../server/functions");
  return (await submitWaitlist({ data: input })) as Awaited<ReturnType<WaitlistSend>>;
};
