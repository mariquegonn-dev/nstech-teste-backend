import { subDays, startOfDay, format, parseISO } from "date-fns";
import "date-fns/locale/pt-BR";

export class DateUtils {
  public isOlderThanDays(data: Date, dias: number): boolean {
    const limite = subDays(new Date(), dias);
    return data < limite;
  }

  public isOlderThanCalendarDays(data: Date, dias: number): boolean {
    const limite = startOfDay(subDays(new Date(), dias));
    const dataInicio = startOfDay(data);
    return dataInicio < limite;
  }

  public isSameDay(data1: Date, data2: Date): boolean {
    return format(data1, "yyyy-MM-dd") === format(data2, "yyyy-MM-dd");
  }

  public mesmaHora(data1: Date, data2: Date): boolean {
    return format(data1, "yyyy-MM-dd HH") === format(data2, "yyyy-MM-dd HH");
  }

  public parseISOString(dataString: string): Date {
    return parseISO(dataString);
  }
}
