import jsPDF from "jspdf";
import type { Report, Member } from "@/types";

export function generatePdf(report: Report, members: Member[]) {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;
  let y = 20;

  const checkY = (increment: number) => {
    if (y + increment > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // Title
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Relatório do Sábado", 105, y, { align: "center" });
  y += 10;
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  const reportDate = report.data.toDate().toLocaleDateString("pt-BR", {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  doc.text(reportDate, 105, y, { align: "center" });
  y += 15;

  const sectionTitle = (title: string) => {
    checkY(15);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, y);
    y += 8;
    doc.setLineWidth(0.5);
    doc.line(14, y-2, 196, y-2);
  };
  
  const contentText = (label: string, value: string) => {
    checkY(7);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    const splitValue = doc.splitTextToSize(value, 120);
    doc.text(splitValue, 60, y);
    y += (splitValue.length * 5) + 3;
  };
  
  const getMemberName = (id: string) => members.find(m => m.id === id)?.nome || "Membro não encontrado";

  // Participantes
  sectionTitle("Participantes");
  contentText("Pessoas Presentes:", report.qtdPessoas.toString());
  contentText("Visitantes:", report.qtdVisitantes.toString());
  if (report.nomesVisitantes) {
    contentText("Nomes dos Visitantes:", report.nomesVisitantes);
  }
  y += 5;

  // Programas
  sectionTitle("Programas e Responsáveis");
  contentText("Santé:", getMemberName(report.santeResponsavel));
  contentText("Histoire:", getMemberName(report.histoireResponsavel));
  contentText("École du Sabbat:", getMemberName(report.ecoleDuSabbatResponsavel));
  contentText("Prédication:", getMemberName(report.predicationResponsavel));
  y += 5;
  
  // Ausências
  if (report.ausentes && report.ausentes.length > 0) {
    sectionTitle("Ausências");
    const absentNames = report.ausentes.map(id => `- ${getMemberName(id)}`).join("\n");
    contentText("Membros Ausentes:", absentNames);
    y += 5;
  }
  
  // Sessão da Tarde
  sectionTitle("Sessão da Tarde");
  contentText("Canção:", report.chanson);
  contentText("Tema do Estudo:", report.etudeTheme);
  if (report.etudeDescricao) {
    contentText("Descrição do Estudo:", report.etudeDescricao);
  }
  y += 5;
  
  // Lembretes
  if (report.rappels && report.rappels.length > 0 && report.rappels[0].rappelNome) {
    sectionTitle("Lembretes (Rappels)");
    report.rappels.forEach(rappel => {
        if(rappel.rappelNome){
            contentText(rappel.rappelNome + ":", rappel.rappelDescricao);
        }
    });
    y += 5;
  }
  
  // Nota Geral
  if (report.notaGeral) {
    sectionTitle("Nota Geral");
    checkY(20);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    const notes = doc.splitTextToSize(report.notaGeral, 182);
    doc.text(notes, 14, y);
    y += (notes.length * 5) + 3;
  }
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(`Página ${i} de ${pageCount}`, 105, pageHeight - 10, { align: "center" });
    doc.text(`Gerado em: ${new Date().toLocaleDateString("pt-BR")}`, 14, pageHeight - 10);
  }

  doc.save(`relatorio_${report.data.toDate().toISOString().split('T')[0]}.pdf`);
}
