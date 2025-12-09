export const handleErrorRequest = (
  _error: any,
  dflt: string = "Something went wrong, Please try again later"
): string => {
  let msg: string | null = null;

  if (typeof _error === "object") {
    for (let error of [...(Array.isArray(_error) ? _error : [_error])]) {
      if (
        error &&
        "response" in error &&
        error.response &&
        "data" in error.response &&
        error.response.data &&
        Object.keys(error.response.data).length
      ) {
        error = error.response.data;
      }
      for (const hv of [
        "message",
        "msg",
        "error",
        "err",
        "localizedMessage",
        "title",
      ]) {
        if (typeof error === "object" && hv in error && error[hv]) {
          msg = error[hv];
          break;
        }
      }
    }
  }

  if ((!msg || !msg.length) && String(_error).length) {
    const uH = String(_error);
    uH && (msg = uH);
  }

  if (
    msg &&
    (msg.match(/(Network Error)/g) ||
      msg.match(/(Request failed with status)/g))
  ) {
    msg = null;
  }

  return (msg || dflt).replace(/(Error: )/g, "");
};
