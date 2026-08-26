import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as Print from "expo-print";
import { getDB } from "@/database/db";
import { ExpenseType } from "@/types";

export const backupDatabase = async (userId: number) => {
  const database = await getDB();
  const [expenses, categories, budgets, goals] = await Promise.all([
    database.getAllAsync("SELECT * FROM expenses WHERE user_id = ?", [userId]),
    database.getAllAsync("SELECT * FROM categories WHERE user_id = ?", [userId]),
    database.getAllAsync("SELECT * FROM budgets WHERE user_id = ?", [userId]),
    database.getAllAsync("SELECT * FROM savings_goals WHERE user_id = ?", [userId]),
  ]);

  const payload = JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), expenses, categories, budgets, goals },
    null,
    2
  );

  const uri = FileSystem.documentDirectory + `expense_backup_${Date.now()}.json`;
  await FileSystem.writeAsStringAsync(uri, payload, { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(uri, { mimeType: "application/json", dialogTitle: "Backup Expenses" });
};

const formatCurrency = (amount: number, currency: string = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const buildCsv = (expenses: ExpenseType[]): string => {
  const header = "ID,Date,Category,Description,Amount,Currency\n";
  const rows = expenses
    .map((e) =>
      [
        e.id ?? "",
        e.date ?? "",
        `"${(e.category || "Uncategorized").replace(/"/g, '""')}"`,
        `"${(e.description || "").replace(/"/g, '""')}"`,
        e.amount ?? 0,
        e.currency ?? "USD",
      ].join(",")
    )
    .join("\n");
  return header + rows;
};

const buildHtml = (expenses: ExpenseType[]): string => {
  const rows = expenses
    .map(
      (e) => `<tr>
        <td>${e.date ?? ""}</td>
        <td>${e.category || "Uncategorized"}</td>
        <td>${e.description || ""}</td>
        <td style="text-align:right">${formatCurrency(e.amount ?? 0, e.currency)}</td>
      </tr>`
    )
    .join("");

  const total = expenses.reduce((s, e) => s + (e.amount ?? 0), 0);

  return `<html><head><meta charset="utf-8" />
    <style>
      body { font-family: sans-serif; padding: 24px; }
      h1 { color: #4f46e5; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { border-bottom: 1px solid #ddd; padding: 8px; text-align: left; }
      tfoot td { font-weight: bold; }
    </style></head>
    <body>
      <h1>Expense Report</h1>
      <p>Generated ${new Date().toLocaleDateString()}</p>
      <table>
        <thead><tr><th>Date</th><th>Category</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="3">Total</td><td style="text-align:right">${formatCurrency(total)}</td></tr></tfoot>
      </table>
    </body></html>`;
};

export const exportCsv = async (expenses: ExpenseType[]) => {
  if (!expenses.length) throw new Error("No expenses to export");
  const csv = buildCsv(expenses);
  const uri = FileSystem.documentDirectory + `expenses_${Date.now()}.csv`;
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(uri, { mimeType: "text/csv", dialogTitle: "Export Expenses (CSV)" });
};

export const exportPdf = async (expenses: ExpenseType[]) => {
  if (!expenses.length) throw new Error("No expenses to export");
  const html = buildHtml(expenses);
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Export Expenses (PDF)" });
};

const buildExcelHtml = (expenses: ExpenseType[]): string => {
  const rows = expenses
    .map(
      (e) => `<tr>
        <td>${e.date ?? ""}</td>
        <td>${e.category || "Uncategorized"}</td>
        <td>${e.description || ""}</td>
        <td style="text-align:right">${formatCurrency(e.amount ?? 0, e.currency)}</td>
      </tr>`
    )
    .join("");

  const total = expenses.reduce((s, e) => s + (e.amount ?? 0), 0);

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Expenses</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>
    <body>
      <h1>Expense Report</h1>
      <p>Generated ${new Date().toLocaleDateString()}</p>
      <table border="1">
        <thead><tr><th>Date</th><th>Category</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="3"><b>Total</b></td><td style="text-align:right"><b>${formatCurrency(total)}</b></td></tr></tfoot>
      </table>
    </body></html>`;
};

export const exportExcel = async (expenses: ExpenseType[]) => {
  if (!expenses.length) throw new Error("No expenses to export");
  const html = buildExcelHtml(expenses);
  const uri = FileSystem.documentDirectory + `expenses_${Date.now()}.xls`;
  await FileSystem.writeAsStringAsync(uri, html, { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(uri, { mimeType: "application/vnd.ms-excel", dialogTitle: "Export Expenses (Excel)" });
};
