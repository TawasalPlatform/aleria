export function getNextRunDate(data: {
  range: string;
  time?: string;
  minuteInterval?: number;
  hourInterval?: number;
  dayOfWeek?: string;
  minutes?: string;
}): Date | undefined {
  const [hours, mins] = data?.time ? data.time.split(":").map(Number) : [0, 0];
  const currentDate = new Date();
  const isValidDate = (date: any) =>
    date instanceof Date && !isNaN(date.getTime());

  switch (data.range) {
    case "day":
      const nextDay = new Date(currentDate);
      nextDay.setHours(hours);
      nextDay.setMinutes(mins);
      if (nextDay <= currentDate) {
        nextDay.setDate(nextDay.getDate() + 1);
      }
      return isValidDate(nextDay) ? nextDay : undefined;
    case "week":
      if (data?.dayOfWeek) {
        const nextWeek = new Date(currentDate);
        nextWeek.setHours(hours);
        nextWeek.setMinutes(mins);
        const daysToAdd = (Number(data.dayOfWeek) - nextWeek.getDay() + 7) % 7;
        nextWeek.setDate(nextWeek.getDate() + daysToAdd);
        if (nextWeek <= currentDate) {
          nextWeek.setDate(nextWeek.getDate() + 7);
        }
        return isValidDate(nextWeek) ? nextWeek : undefined;
      }
    case "hour":
      const nextHour = new Date(currentDate);
      if (data?.minutes) {
        nextHour.setMinutes(Number(data.minutes));
        if (nextHour <= currentDate) {
          nextHour.setHours(nextHour.getHours() + 1);
        }
        return isValidDate(nextHour) ? nextHour : undefined;
      }
    case "minute":
      const nextMinute = new Date(currentDate);
      if (data?.minuteInterval) {
        nextMinute.setMinutes(
          nextMinute.getMinutes() + Number(data.minuteInterval),
        );
        if (nextMinute <= currentDate) {
          nextMinute.setHours(nextMinute.getHours() + 1);
        }
        return isValidDate(nextMinute) ? nextMinute : undefined;
      }
    case "xHours":
      const nextXHours = new Date(currentDate);
      if (data.minutes && data.hourInterval) {
        nextXHours.setMinutes(Number(data.minutes));
        nextXHours.setHours(nextXHours.getHours() + Number(data.hourInterval));
        if (nextXHours <= currentDate) {
          nextXHours.setHours(
            nextXHours.getHours() + Number(data.hourInterval),
          );
        }
        return isValidDate(nextXHours) ? nextXHours : undefined;
      }
  }
}
