const PDFDocument = require('pdfkit');

/**
 * Generates a branded Prescription PDF
 * @param {Object} prescription - The prescription object
 * @param {Object} patient - The patient user details
 * @param {Object} doctor - The doctor user details
 * @returns {Promise<Buffer>} - Resolves to the PDF buffer
 */
function generatePrescriptionPDF(prescription, patient, doctor) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', err => reject(err));
      
      // Draw Header Card (Teal Accent matching frontend theme)
      doc.rect(40, 40, 515, 60).fill('#0f766e');
      
      // Header Text
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(18)
         .text('UPCRED-X HEALTHBRIDGE SYSTEM', 55, 52);
      doc.fontSize(10).font('Helvetica')
         .text('Official Digital Prescription Record', 55, 75);
         
      let y = 120;
      
      // Prescription Info Title
      doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(14).text('PRESCRIPTION DETAILS', 40, y);
      y += 20;
      
      doc.moveTo(40, y).lineTo(555, y).strokeColor('#0f766e').lineWidth(1.5).stroke();
      y += 15;
      
      // Grid 1: Prescription Metadata (2 columns)
      doc.fillColor('#4b5563').font('Helvetica-Bold').fontSize(10);
      doc.text('Prescription ID:', 40, y);
      doc.font('Helvetica').fillColor('#1f2937').text(prescription.id, 140, y);
      
      doc.fillColor('#4b5563').font('Helvetica-Bold');
      doc.text('Status:', 300, y);
      
      let statusText = 'Pending Payment';
      if (prescription.status === 'paid') statusText = 'Paid (Ready to Collect)';
      if (prescription.status === 'dispensed') statusText = 'Dispensed / Collected';
      if (prescription.status === 'cancelled') statusText = 'Cancelled / Refunded';
      
      doc.font('Helvetica-Bold').fillColor(
        prescription.status === 'dispensed' ? '#15803d' : 
        prescription.status === 'paid' ? '#1d4ed8' : 
        prescription.status === 'cancelled' ? '#b91c1c' : '#b45309'
      ).text(statusText, 380, y);
      
      y += 18;
      
      doc.fillColor('#4b5563').font('Helvetica-Bold').text('Date Issued:', 40, y);
      doc.font('Helvetica').fillColor('#1f2937').text(new Date(prescription.created_at).toLocaleString('en-IN'), 140, y);
      
      if (prescription.dispensed_at) {
          doc.fillColor('#4b5563').font('Helvetica-Bold').text('Dispensed At:', 300, y);
          doc.font('Helvetica').fillColor('#1f2937').text(new Date(prescription.dispensed_at).toLocaleString('en-IN'), 380, y);
          y += 18;
      } else if (prescription.paid_at) {
          doc.fillColor('#4b5563').font('Helvetica-Bold').text('Paid At:', 300, y);
          doc.font('Helvetica').fillColor('#1f2937').text(new Date(prescription.paid_at).toLocaleString('en-IN'), 380, y);
          y += 18;
      } else {
          y += 18;
      }
      
      y += 10;
      
      // Patient & Doctor Information boxes (side by side)
      // Left Box: Patient Details
      doc.rect(40, y, 240, 105).strokeColor('#e5e7eb').lineWidth(1).stroke();
      doc.fillColor('#374151').font('Helvetica-Bold').fontSize(11).text('Patient Details', 50, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#4b5563');
      doc.text(`Name: ${patient ? patient.name : 'Unknown'}`, 50, y + 27);
      doc.text(`Email: ${patient ? patient.email : 'N/A'}`, 50, y + 40);
      doc.text(`Age: ${patient && patient.age ? patient.age : 'N/A'}  |  Gender: ${patient && patient.gender ? patient.gender : 'N/A'}`, 50, y + 53);
      doc.text(`Blood Group: ${patient && patient.blood_group ? patient.blood_group : 'N/A'}`, 50, y + 66);
      doc.text(`Phone: ${patient && patient.phone ? patient.phone : 'N/A'}`, 50, y + 79);
      
      // Right Box: Doctor Details
      doc.rect(315, y, 240, 105).strokeColor('#e5e7eb').lineWidth(1).stroke();
      doc.fillColor('#374151').font('Helvetica-Bold').fontSize(11).text('Doctor Details', 325, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#4b5563');
      doc.text(`Name: Dr. ${doctor ? doctor.name : (prescription.doctor_name || 'Specialist')}`, 325, y + 27);
      doc.text(`Email: ${doctor ? doctor.email : 'N/A'}`, 325, y + 40);
      doc.text(`Specialization: ${doctor && doctor.specialization ? doctor.specialization : 'General Physician'}`, 325, y + 53);
      doc.text(`Hospital: ${doctor && doctor.hospital ? doctor.hospital : 'HealthBridge Clinic'}`, 325, y + 66);
      if (doctor && doctor.license_no) {
          doc.text(`License No: ${doctor.license_no}`, 325, y + 79);
      }
      
      y += 125;
      
      // Diagnosis Details Banner
      doc.rect(40, y, 515, 55).fill('#f0fdfa');
      doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(10).text('DIAGNOSIS INFORMATION', 50, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#1e293b');
      let diagText = `ICD-11: ${prescription.icd_code} - ${prescription.icd_name}`;
      if (prescription.tm2_code) {
          diagText += `  (TM2: ${prescription.tm2_code})`;
      }
      doc.text(diagText, 50, y + 23);
      if (prescription.diagnosis_notes) {
          doc.text(`Notes: ${prescription.diagnosis_notes}`, 50, y + 36, { width: 495 });
      }
      
      y += 70;
      
      // Prescribed Medicines Title
      doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(12).text('PRESCRIBED MEDICINES', 40, y);
      y += 18;
      
      // Table Header
      doc.rect(40, y, 515, 20).fill('#0f766e');
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
      doc.text('S.No', 45, y + 6);
      doc.text('Medicine Name', 80, y + 6);
      doc.text('Dosage & Frequency', 240, y + 6);
      doc.text('Duration', 410, y + 6);
      doc.text('Unit Cost', 500, y + 6);
      
      y += 20;
      
      // Table Rows
      if (prescription.items && prescription.items.length > 0) {
          prescription.items.forEach((m, idx) => {
              if (y > 740) {
                  doc.addPage();
                  y = 40;
              }
              // Alternating background
              if (idx % 2 === 1) {
                  doc.rect(40, y, 515, 22).fill('#f8fafc');
              }
              doc.fillColor('#1f2937').font('Helvetica').fontSize(9);
              doc.text(`${idx + 1}`, 45, y + 6);
              doc.text(m.medicine_name, 80, y + 6, { width: 150 });
              doc.text(`${m.dosage} - ${m.frequency}`, 240, y + 6, { width: 160 });
              doc.text(m.duration, 410, y + 6, { width: 80 });
              doc.text(`₹${(m.unit_cost || 0).toFixed(2)}`, 500, y + 6);
              
              if (m.notes) {
                  y += 22;
                  if (y > 740) { doc.addPage(); y = 40; }
                  doc.fillColor('#64748b').font('Helvetica-Oblique').fontSize(8);
                  doc.text(`* Notes: ${m.notes}`, 80, y + 2, { width: 420 });
                  y += 12;
              } else {
                  y += 22;
              }
          });
      } else {
          doc.fillColor('#64748b').font('Helvetica').fontSize(9).text('No medicines prescribed.', 50, y + 6);
          y += 22;
      }
      
      if (y > 710) {
          doc.addPage();
          y = 40;
      }
      
      // Total cost summary
      y += 10;
      doc.moveTo(40, y).lineTo(555, y).strokeColor('#e5e7eb').lineWidth(1).stroke();
      y += 10;
      doc.fillColor('#111827').font('Helvetica-Bold').fontSize(12).text(`Total Cost:`, 380, y);
      doc.fillColor('#0f766e').text(`₹${prescription.total_cost.toFixed(2)}`, 495, y, { align: 'right', width: 60 });
      
      // Footer notice
      y = 750;
      doc.moveTo(40, y).lineTo(555, y).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
      if (prescription.blockchain_hash) {
          doc.fillColor('#0f766e').font('Helvetica-Bold').fontSize(7)
             .text(`⛓️ Blockchain Secured: Block #${prescription.block_number}  |  Tx: ${prescription.blockchain_hash}`, 40, y + 6, { align: 'center' });
          doc.fillColor('#64748b').font('Helvetica').fontSize(7.5)
             .text('UpCred-X HealthBridge System · Cryptographically signed and stored in the decentralized trust ledger.', 40, y + 15, { align: 'center' });
      } else {
          doc.fillColor('#64748b').font('Helvetica').fontSize(8)
             .text('UpCred-X HealthBridge System · This is a digitally signed, official medical prescription.', 40, y + 8, { align: 'center' });
      }

      
      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Generates a branded Consultation Alarm & Timings Ticket PDF
 * @param {Object} consultation - The consultation booking object
 * @param {Object} patient - The patient user details
 * @param {Object} doctor - The doctor user details
 * @returns {Promise<Buffer>} - Resolves to the PDF buffer
 */
function generateConsultationAlarmPDF(consultation, patient, doctor) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', err => reject(err));
      
      // Draw Header Card (Purple Accent matching frontend theme)
      doc.rect(40, 40, 515, 60).fill('#7c3aed');
      
      // Header Text
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(18)
         .text('UPCRED-X HEALTHBRIDGE Telehealth Ticket', 55, 52);
      doc.fontSize(10).font('Helvetica')
         .text('Scheduled Appointment & Alarm Information', 55, 75);
         
      let y = 120;
      
      // Appointment Title
      doc.fillColor('#7c3aed').font('Helvetica-Bold').fontSize(14).text('APPOINTMENT TICKET', 40, y);
      y += 20;
      
      doc.moveTo(40, y).lineTo(555, y).strokeColor('#7c3aed').lineWidth(1.5).stroke();
      y += 15;
      
      // Ticket Metadata Grid
      doc.fillColor('#4b5563').font('Helvetica-Bold').fontSize(10);
      doc.text('Appointment ID:', 40, y);
      doc.font('Helvetica').fillColor('#1f2937').text(consultation.id, 140, y);
      
      doc.fillColor('#4b5563').font('Helvetica-Bold');
      doc.text('Status:', 300, y);
      
      let statusText = 'Pending Approval';
      if (consultation.status === 'accepted') statusText = 'Confirmed & Scheduled';
      if (consultation.status === 'rejected') statusText = 'Declined';
      
      doc.font('Helvetica-Bold').fillColor(
        consultation.status === 'accepted' ? '#15803d' : 
        consultation.status === 'rejected' ? '#b91c1c' : '#b45309'
      ).text(statusText, 380, y);
      
      y += 18;
      
      doc.fillColor('#4b5563').font('Helvetica-Bold').text('Date Booked:', 40, y);
      doc.font('Helvetica').fillColor('#1f2937').text(new Date(consultation.created_at).toLocaleString('en-IN'), 140, y);
      
      doc.fillColor('#4b5563').font('Helvetica-Bold').text('Medical System:', 300, y);
      doc.font('Helvetica').fillColor('#1f2937').text(consultation.medical_system, 380, y);
      
      y += 25;
      
      // Patient & Doctor Information boxes (side by side)
      // Left Box: Patient Details
      doc.rect(40, y, 240, 100).strokeColor('#e5e7eb').lineWidth(1).stroke();
      doc.fillColor('#374151').font('Helvetica-Bold').fontSize(11).text('Patient Details', 50, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#4b5563');
      doc.text(`Name: ${patient ? patient.name : consultation.client_name}`, 50, y + 25);
      doc.text(`Email: ${patient ? patient.email : 'N/A'}`, 50, y + 38);
      doc.text(`Age: ${patient && patient.age ? patient.age : 'N/A'}  |  Gender: ${patient && patient.gender ? patient.gender : 'N/A'}`, 50, y + 51);
      doc.text(`Blood Group: ${patient && patient.blood_group ? patient.blood_group : 'N/A'}`, 50, y + 66);
      doc.text(`Phone: ${patient && patient.phone ? patient.phone : 'N/A'}`, 50, y + 77);
      
      // Right Box: Doctor Details
      doc.rect(315, y, 240, 100).strokeColor('#e5e7eb').lineWidth(1).stroke();
      doc.fillColor('#374151').font('Helvetica-Bold').fontSize(11).text('Doctor Details', 325, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#4b5563');
      doc.text(`Name: Dr. ${doctor ? doctor.name : 'Specialist'}`, 325, y + 25);
      doc.text(`Email: ${doctor ? doctor.email : 'N/A'}`, 325, y + 38);
      doc.text(`Specialization: ${doctor && doctor.specialization ? doctor.specialization : 'General Physician'}`, 325, y + 51);
      doc.text(`Hospital: ${doctor && doctor.hospital ? doctor.hospital : 'HealthBridge Clinic'}`, 325, y + 66);
      if (doctor && doctor.license_no) {
          doc.text(`License No: ${doctor.license_no}`, 325, y + 79);
      }
      
      y += 115;
      
      // Booking Timings Box
      if (consultation.status === 'accepted' && consultation.consult_time) {
          const startTime = new Date(consultation.consult_time);
          const durStr = (consultation.consult_duration || '30 minutes').toLowerCase();
          let durMs = 30 * 60 * 1000;
          const hourMatch = durStr.match(/(\d+)\s*hour/);
          const minMatch = durStr.match(/(\d+)\s*min/);
          if (hourMatch) durMs = parseInt(hourMatch[1]) * 60 * 60 * 1000;
          else if (minMatch) durMs = parseInt(minMatch[1]) * 60 * 1000;
          
          const endTime = new Date(startTime.getTime() + durMs);
          
          doc.rect(40, y, 515, 65).fill('#f5f3ff');
          doc.fillColor('#7c3aed').font('Helvetica-Bold').fontSize(10).text('SCHEDULE & TIMINGS', 50, y + 10);
          
          doc.font('Helvetica').fontSize(9).fillColor('#1e293b');
          doc.text(`Scheduled Time:  ${startTime.toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}`, 50, y + 25);
          doc.text(`Duration:            ${consultation.consult_duration || '30 minutes'}`, 50, y + 38);
          doc.text(`Expected End:    ${endTime.toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}`, 50, y + 51);
          
          y += 80;
      }
      
      // Alarm Details Banner
      doc.rect(40, y, 515, 75).fill('#fff7ed').strokeColor('#ffedd5').lineWidth(1).stroke();
      doc.fillColor('#c2410c').font('Helvetica-Bold').fontSize(10).text('⏱️ COUNTDOWN ALARM INFORMATION', 50, y + 10);
      doc.font('Helvetica').fontSize(9).fillColor('#7c2d12');
      doc.text('• Pre-session Alarm: Automatically starts ringing 15 minutes before the scheduled time.', 50, y + 24);
      doc.text('• Purpose: Gives you enough time to check internet connection, set up audio/video devices, and log in.', 50, y + 37);
      doc.text('• Notification System: The app will trigger an audio beep sequence directly in your browser.', 50, y + 50);
      doc.text('• Action: Navigate to the "Consultation Alarms" tab on your Patient Dashboard to watch the countdown.', 50, y + 63);
      
      y += 90;
      
      // Documents to Carry
      if (consultation.docs_to_carry) {
          doc.fillColor('#7c3aed').font('Helvetica-Bold').fontSize(10).text('📋 DOCUMENTS TO CARRY', 40, y);
          y += 18;
          doc.rect(40, y, 515, 40).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
          doc.font('Helvetica-Oblique').fontSize(9).fillColor('#334155')
             .text(consultation.docs_to_carry, 50, y + 10, { width: 495 });
          y += 55;
      }
      
      // Doctor's Message / Notes (if any)
      if (consultation.message) {
          doc.fillColor('#7c3aed').font('Helvetica-Bold').fontSize(10).text('✉️ PATIENT CONSULTATION REASON / MESSAGE', 40, y);
          y += 18;
          doc.rect(40, y, 515, 45).fill('#f8fafc');
          doc.font('Helvetica-Oblique').fontSize(9).fillColor('#475569')
             .text(`"${consultation.message}"`, 50, y + 10, { width: 495 });
          y += 60;
      }
      
      // Footer notice
      y = 760;
      doc.moveTo(40, y).lineTo(555, y).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
      doc.fillColor('#64748b').font('Helvetica').fontSize(8)
         .text('UpCred-X Telehealth bridge · Please be present online at the scheduled consultation time.', 40, y + 8, { align: 'center' });
      
      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

module.exports = {
  generatePrescriptionPDF,
  generateConsultationAlarmPDF
};
