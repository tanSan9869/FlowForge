function info(message, meta = {}) {
  console.log(message, meta);
}

function error(message, meta = {}) {
  console.error(message, meta);
}

module.exports = {
  info,
  error,
};
