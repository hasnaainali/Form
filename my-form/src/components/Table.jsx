export const getGrade = (cgpa) => {
  if (cgpa === 4) return 'A+'
  if (cgpa >= 3.7) return 'A'
  if (cgpa >= 3.3) return 'B+'
  if (cgpa >= 3.0) return 'B'
  if (cgpa >= 2.7) return 'B-'
  if (cgpa >= 2.3) return 'C+'
  if (cgpa >= 2.0) return 'C'
  if (cgpa >= 1.7) return 'D'
  return 'F'
}

export const getCellValue = (fields, column) => {
  const isSchool = ['Matric', 'Intermediate'].includes(fields.degreeLevel)

  if (column.key === 'degreeLevel') {
    return fields.degreeLevel === 'Other' && fields.customLevel ? fields.customLevel : (fields.degreeLevel || '-')
  }
  if (column.computed === 'degree') {
    return fields.customDegree || fields.customDegreeMatric || fields.customDegreeInter || fields.degreeNameMatric || fields.degreeNameInter || fields.degreeNameHigher || '-'
  }
  if (column.computed === 'education') {
    if (isSchool) {
      return fields.obtainedMarks && fields.totalMarks
        ? `${((fields.obtainedMarks / fields.totalMarks) * 100).toFixed(2)}%`
        : '-'
    }
    return fields.cgpa ? `Grade: ${getGrade(parseFloat(fields.cgpa))}` : '-'
  }
  if (column.key === 'obtainedMarks') return isSchool ? (fields.obtainedMarks || '-') : (fields.cgpa || '-')
  if (column.key === 'totalMarks') return isSchool ? (fields.totalMarks || '-') : '4'

  return fields[column.key] || '-'
}

export default function Table({ columns = [], records = [], onEdit, onDelete, readOnly = false }) {
  if (!records.length) {
    return <p className="table-no-records">No records found</p>
  }

  return (
    <div className="table-wrapper">
      <table className="table-custom">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key}>{col.label}</th>
            ))}
            {!readOnly && <th className="table-actions-header">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {records.map(row => (
            <tr key={row.id}>
              {columns.map(col => (
                <td key={col.key}>
                  {getCellValue(row.fields || {}, col)}
                </td>
              ))}
              {!readOnly && (
                <td className="table-actions-cell">
                  <div className="table-actions-wrapper">
                    <button className="table-edit-btn" onClick={() => onEdit(row)}>Edit</button>
                    <button className="table-delete-btn" onClick={() => onDelete(row.id)}>Delete</button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}