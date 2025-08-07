"use client";
import { useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable"; // Import the autoTable plugin

type InvoiceItem = {
  description: string;
  quantity: number;
  price: number;
};

export default function InvoiceGenerator() {
  const [invoice, setInvoice] = useState<{
    client: string;
    date: string;
    items: InvoiceItem[];
    invoiceNumber: string;
    companyAddress: string;
  }>({
    client: "",
    date: "",
    invoiceNumber: "INV-001",
    companyAddress: "123 Techra Avenue, City, Country",
    items: [{ description: "", quantity: 1, price: 0 }],
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
    field: keyof InvoiceItem
  ) => {
    const updatedItems = [...invoice.items];

    if (field === "quantity" || field === "price") {
      updatedItems[index][field] = Number(e.target.value) as never;
    } else {
      updatedItems[index][field] = e.target.value as never;
    }

    setInvoice({ ...invoice, items: updatedItems });
  };

  const addItem = () => {
    setInvoice({
      ...invoice,
      items: [...invoice.items, { description: "", quantity: 1, price: 0 }],
    });
  };

  const removeItem = (index: number) => {
    const updatedItems = invoice.items.filter((_, i) => i !== index);
    setInvoice({ ...invoice, items: updatedItems });
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const logo = "/logo.png"; // Ensure this is a valid image path

    // Add company logo at the top center
    const imgWidth = 50;
    const imgHeight = 50;
    const centerX = (doc.internal.pageSize.width - imgWidth) / 2;
    doc.addImage(logo, "PNG", centerX, 10, imgWidth, imgHeight);

    // Watermark
    doc.setTextColor(200);
    doc.setFontSize(50);
    doc.text("Techra Softwares", 35, 150, { angle: 45 });

    // Header and Address Section
    doc.setTextColor(0);
    doc.setFontSize(18);
    doc.text("Techra Softwares", 20, 70);
    doc.setFontSize(12);
    doc.text(invoice.companyAddress, 20, 80);

    // Invoice Information (Invoice Number, Date, Client)
    doc.setFontSize(14);
    doc.text(`Invoice: ${invoice.invoiceNumber}`, 150, 70);
    doc.text(`Date: ${invoice.date}`, 150, 80);
    doc.text(`Client: ${invoice.client}`, 150, 90);

    // Table with Items List
    const startY = 110;
    (doc as any).autoTable({
      startY,
      head: [["Description", "Quantity", "Price", "Total"]],
      body: invoice.items.map((item) => [
        item.description,
        item.quantity,
        `$${item.price.toFixed(2)}`,
        `$${(item.quantity * item.price).toFixed(2)}`,
      ]),
      theme: "grid",
      headStyles: { fillColor: [0, 51, 102], textColor: [255, 255, 255] },
      bodyStyles: { fontSize: 10, textColor: [0, 0, 0] },
    });

    // Access the final Y position automatically after autoTable
    const currentY = doc.autoTable.previous.finalY;

    // Add total price in a larger, bold font
    const total = invoice.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Amount: $${total.toFixed(2)}`, 20, currentY + 10);

    // Footer Section with additional info
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Thank you for your business!", 20, currentY + 30);
    doc.text(
      "For any inquiries, contact us at support@techra.com",
      20,
      currentY + 35
    );

    // Signature section
    doc.text("Receiver Signature", 20, currentY + 50);
    doc.line(20, currentY + 55, 80, currentY + 55);

    doc.text("CTO Signature", 120, currentY + 50);
    doc.line(120, currentY + 55, 180, currentY + 55);

    doc.save("invoice.pdf");
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow-lg rounded-lg my-20 border">
      <h1 className="text-5xl font-bold mb-4 text-center text-blue-900">
        Invoice Generator
      </h1>

      {/* Upload Logo */}
      <div className="flex justify-center mb-4">
        <img src="/logo.svg" alt="Company Logo" className="h-16" />
      </div>

      <input
        type="text"
        placeholder="Client Name"
        value={invoice.client}
        onChange={(e) => setInvoice({ ...invoice, client: e.target.value })}
        className="w-full p-2 border rounded mb-4 text-black"
      />

      {/* Invoice Number */}
      <input
        type="text"
        placeholder="Invoice Number"
        value={invoice.invoiceNumber}
        onChange={(e) =>
          setInvoice({ ...invoice, invoiceNumber: e.target.value })
        }
        className="w-full p-2 border rounded mb-4 text-black"
      />

      {/* Date and Address Inputs with Flexbox Layout */}
      <div className="flex space-x-4 mb-4">
        <input
          type="date"
          value={invoice.date}
          onChange={(e) => setInvoice({ ...invoice, date: e.target.value })}
          className="flex-1 p-2 border rounded text-black"
        />
        <textarea
          placeholder="Company Address"
          value={invoice.companyAddress}
          onChange={(e) =>
            setInvoice({ ...invoice, companyAddress: e.target.value })
          }
          className="flex-1 p-2 border rounded text-black resize-none"
          rows={3} // Adjust this for multi-line text
        />
      </div>

      {/* Items Table */}
      <table className="w-full border mb-4">
        <thead>
          <tr className="bg-gray-200 text-green-600">
            <th className="p-2">Description</th>
            <th className="p-2">Qty</th>
            <th className="p-2">Price</th>
            <th className="p-2">Total</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody className="text-black">
          {invoice.items.map((item, index) => (
            <tr key={index} className="border">
              <td className="p-2">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => handleInputChange(e, index, "description")}
                  className="w-full border p-1"
                />
              </td>
              <td className="p-2">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleInputChange(e, index, "quantity")}
                  className="w-full border p-1"
                />
              </td>
              <td className="p-2">
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => handleInputChange(e, index, "price")}
                  className="w-full border p-1"
                />
              </td>
              <td className="p-2 text-center">
                ${(item.quantity * item.price).toFixed(2)}
              </td>
              <td className="p-2">
                <button
                  onClick={() => removeItem(index)}
                  className="bg-red-500 text-white px-3 rounded"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={addItem}
        className="bg-blue-500 text-white px-4 py-2 rounded mt-2 w-full"
      >
        + Add Item
      </button>

      <button
        onClick={generatePDF}
        className="bg-green-500 text-white px-4 py-2 rounded mt-4 w-full"
      >
        Download Invoice
      </button>
    </div>
  );
}
