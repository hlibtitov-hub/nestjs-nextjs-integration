const axios = require('axios');
const ApiError = require('../utils/ApiError');

async function runTests({ lang, code, func_name, tests }) {
  const url = process.env.CODE_RUNNER_URL;
  try {
    const { data } = await axios.post(url, { lang, code, func_name, tests }, { timeout: 30000 });
    return data;
  } catch (err) {
    if (err.response) {
      throw new ApiError(502, `Code runner error: ${err.response.data?.message || err.response.statusText}`);
    }
    throw new ApiError(502, 'Could not reach the code runner service');
  }
}

module.exports = { runTests };
