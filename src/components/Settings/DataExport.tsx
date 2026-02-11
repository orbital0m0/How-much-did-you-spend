import { Database, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, FixedExpense } from '../../types';
import { formatDate } from '../../utils/format';

interface DataExportProps {
  transactions: Transaction[];
  fixedExpenses: FixedExpense[];
}

export default function DataExport({ transactions, fixedExpenses }: DataExportProps) {
  const exportToExcel = () => {
    const transactionData = transactions.map((t) => ({
      날짜: formatDate(t.date),
      유형: t.type === 'income' ? '수입' : '지출',
      카테고리: t.category,
      내용: t.description,
      금액: t.amount,
      결제수단: t.paymentMethod === 'card' ? '카드' : '현금',
      할부: t.installment || '-',
    }));

    const fixedData = fixedExpenses.map((e) => ({
      카테고리: e.category,
      항목명: e.name,
      금액: e.amount,
      결제일: `${e.paymentDay}일`,
      결제수단: e.paymentMethod === 'card' ? '카드' : '현금',
    }));

    const wb = XLSX.utils.book_new();

    const wsTransactions = XLSX.utils.json_to_sheet(transactionData);
    XLSX.utils.book_append_sheet(wb, wsTransactions, '거래내역');

    const wsFixed = XLSX.utils.json_to_sheet(fixedData);
    XLSX.utils.book_append_sheet(wb, wsFixed, '고정지출');

    XLSX.writeFile(wb, `얼마썼니_데이터_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportToPDF = async () => {
    // Load font as ArrayBuffer at runtime (bypasses Vite bundling & jsPDF atob)
    const response = await fetch('/fonts/NanumGothic-Regular.ttf');
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Convert to binary string - starts with \x00\x01\x00\x00 so jsPDF skips atob()
    const chunks: string[] = [];
    for (let i = 0; i < bytes.length; i += 8192) {
      const chunk = bytes.subarray(i, Math.min(i + 8192, bytes.length));
      chunks.push(String.fromCharCode.apply(null, Array.from(chunk)));
    }
    const binaryString = chunks.join('');

    const doc = new jsPDF();
    doc.addFileToVFS('NanumGothic-Regular.ttf', binaryString);
    doc.addFont('NanumGothic-Regular.ttf', 'NanumGothic', 'normal');
    doc.setFont('NanumGothic', 'normal');

    doc.setFontSize(18);
    doc.text('가계부 리포트', 14, 22);

    doc.setFontSize(10);
    doc.text(`생성일: ${new Date().toLocaleDateString('ko-KR')}`, 14, 30);

    // Transactions table
    doc.setFontSize(14);
    doc.text('거래 내역', 14, 45);

    const transactionRows = transactions.map((t) => [
      t.date,
      t.type === 'income' ? '수입' : '지출',
      t.category,
      t.description || '-',
      t.amount.toLocaleString(),
      t.paymentMethod === 'card' ? '카드' : '현금',
    ]);

    autoTable(doc, {
      startY: 50,
      head: [['날짜', '유형', '카테고리', '내용', '금액', '결제수단']],
      body: transactionRows,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246], font: 'NanumGothic' },
      styles: { font: 'NanumGothic' },
    });

    // Fixed expenses table
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY || 100;

    doc.setFont('NanumGothic', 'normal');
    doc.setFontSize(14);
    doc.text('고정 지출', 14, finalY + 15);

    const fixedRows = fixedExpenses.map((e) => [
      e.category,
      e.name,
      e.amount.toLocaleString(),
      `매달 ${e.paymentDay}일`,
      e.paymentMethod === 'card' ? '카드' : '현금',
    ]);

    autoTable(doc, {
      startY: finalY + 20,
      head: [['카테고리', '항목명', '금액', '결제일', '결제수단']],
      body: fixedRows,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246], font: 'NanumGothic' },
      styles: { font: 'NanumGothic' },
    });

    doc.save(`가계부_리포트_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
          <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">데이터 관리</h3>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        귀하의 재무 데이터를 안전하게 백업하거나 다른 프로그램에서 사용할 수 있도록 내보냅니다.
      </p>

      <div className="flex gap-3">
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Excel로 내보내기
          </span>
        </button>

        <button
          onClick={exportToPDF}
          className="flex items-center gap-2 px-4 py-2.5 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
        >
          <FileText className="w-5 h-5 text-red-600" />
          <span className="text-sm font-medium text-red-600 dark:text-red-400">
            PDF로 내보내기
          </span>
        </button>
      </div>
    </div>
  );
}
