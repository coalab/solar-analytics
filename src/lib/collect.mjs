const QUOTA_ERROR = "LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR";

/**
 * days를 순서대로 수집한다. 이미 저장된 날짜는 API를 부르지 않는다(force면 다시 받음).
 * 일일 요청 한도에 걸리면 저장한 데까지만 두고 멈춘다.
 */
export async function collectDays({ days, force, hasDay, fetchDay, save, log = console.log }) {
  for (const day of days) {
    if (!force && (await hasDay(day))) continue;
    let rows;
    try {
      rows = await fetchDay(day);
    } catch (error) {
      if (!String(error.message).includes(QUOTA_ERROR)) throw error;
      log(`${day}: 일일 요청 한도 초과. 다음 실행에서 이어서 수집합니다.`);
      return;
    }
    log(`${day}: ${rows.length}건`);
    if (rows.length) await save(rows);
  }
}
