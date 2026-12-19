const filterFields = (fields, excludedData = []) => {
  const excludedDataForAllEntity = ['isDeleted', '__v'];
  const blackList = [...excludedDataForAllEntity, ...excludedData];

  if (!fields) {
    return blackList.map((f) => `-${f}`).join(' ');
  }

  return fields
    .split(',')
    .filter((f) => !blackList.includes(f.replace('-', '')))
    .join(' ');
};

module.exports = filterFields;
