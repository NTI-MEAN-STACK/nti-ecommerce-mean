const mongoose = require('mongoose');
const filterFields = require('./filterFields');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class ApiFeatures {
  constructor(query, queryStr) {
    this.query = query;
    this.queryStr = queryStr || {};
    this.queryFilter = {};
    this.querySearch = {};
    this.page = 1;
    this.limit = 10;
  }

  filter() {
    const queryObj = { ...this.queryStr };
    const excludedParams = [
      'sort',
      'search',
      'fields',
      'limit',
      'page',
      'skip',
      'isDeleted',
    ];
    excludedParams.forEach((param) => delete queryObj[param]);

    // Convert operators: gt, gte, lt, lte, ne -> $gt, $gte, ...
    let queryString = JSON.stringify(queryObj);
    queryString = queryString.replace(
      /\b(gt|gte|lt|lte|ne)\b/g,
      (match) => `$${match}`
    );

    this.queryFilter = JSON.parse(queryString);


    this.query = this.query.find(this.queryFilter);
    return this;
  }

  search() {
    if (this.queryStr.search && typeof this.queryStr.search === 'string') {
      const safeKeyword = escapeRegex(this.queryStr.search.trim());
      if (safeKeyword) {
        this.querySearch = mongoose.trusted({
          $or: [
            {
              name: mongoose.trusted({
                $regex: `^${safeKeyword}`,
                $options: 'i',
              }),
            },
            {
              description: mongoose.trusted({
                $regex: safeKeyword,
                $options: 'i',
              }),
            },
          ],
        });
        this.query = this.query.find(this.querySearch);
      }
    }
    return this;
  }

  sort() {
    if (this.queryStr.sort && typeof this.queryStr.sort === 'string') {
      const sortBy = this.queryStr.sort.split(',').join(' ');
      const withTieBreaker = sortBy.includes('_id') ? sortBy : `${sortBy} -_id`;
      this.query = this.query.sort(withTieBreaker);
    } else {
      this.query = this.query.sort('-createdAt -_id');
    }
    return this;
  }

  fields() {
    const rawFields =
      typeof this.queryStr.fields === 'string' ? this.queryStr.fields : '';
    const selectedFields = filterFields(rawFields, ['isDeleted', '__v']);
    this.query = this.query.select(selectedFields);
    return this;
  }

  pagination() {
    const page = Math.max(parseInt(this.queryStr.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(this.queryStr.limit, 10) || 10, 1),
      100
    );
    const skip = (page - 1) * limit;

    this.page = page;
    this.limit = limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = ApiFeatures;
