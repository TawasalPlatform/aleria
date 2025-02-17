export const getLiteInvite = (email: string, link: string, source: string) => {
  return `
  <!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>welcome to aleria</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: black;
      color: white;
      font-family: Arial, sans-serif;
    "
  >
    <table
      width="100%"
      border="0"
      cellspacing="0"
      cellpadding="0"
      style="background-color: black"
    >
      <tr>
        <td align="center">
          <table
            width="393"
            border="0"
            cellspacing="0"
            cellpadding="0"
            style="background-color: black"
          >
            <tr>
              <td align="center" style="padding: 20px">
                <img
                  alt=""
                  src="https://aleria.com/assets/aleria_cube.png"
                  width="393"
                  height="340"
                />
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: #03ff00;
                    color: #fff;
                    text-align: center;
                    font-family: Arial;
                    font-size: 36px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 110%;
                    text-transform: lowercase;
                  "
                  >welcome to</span
                >
                <span
                  style="
                    color: #03ff00;
                    text-align: center;
                    font-family: Arial;
                    font-size: 36px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 110%;
                    text-transform: lowercase;
                  "
                  >aleria</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: white;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 21px;
                    word-wrap: break-word;
                    text-decoration: none;
                  "
                  >dear
                  <span style="color: #00ff00">${email}</span>
                  ,</span>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: white;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 22.4px;
                    word-wrap: break-word;
                  "
                  >welcome to aleria! we are glad to have you on board.</span
                >
                <br />
                <span
                  style="
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 22.4px;
                    word-wrap: break-word;
                  "
                  >aleria simplifies your work by processing data, performing
                  actions on your behalf, and enhancing collaboration.</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px">
                <span
                  style="
                    color: #03ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 21px;
                    word-wrap: break-word;
                  "
                  >let’s get you started with aleria</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px">
                <div
                  style="
                    background-color: #00ff00;
                    width: 330px;
                    height: 30px;
                    padding: 10px 16px;
                    align-content: center;
                    border-radius: 10px;
                  "
                >
                  <a
                    href="${link}"
                    style="
                      color: black;
                      text-decoration: none;
                      font-size: 14px;
                      font-weight: 700;
                      text-transform: lowercase;
                      line-height: 16px;
                      word-wrap: break-word;
                    "
                  >
                    complete onboarding →
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 50px 20px 0px 20px">
                <span
                  style="
                    color: #03ff00;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                  >aleria lite</span>
                <span
                  style="
                    color: white;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                >
                  key features</span>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px 20px 20px 20px">
                <tr>
                  <td align="center">
                    <span
                      style="
                        color: rgba(255, 255, 255, 0.61);
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >work with files and URLs up to</span
                    >
                    <span
                      style="
                        color: #00ff00;
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >5 Gb</span
                    >
                    <br />
                    <span
                      style="
                        color: #00ff00;
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >online</span
                    >
                    <span
                      style="
                        color: rgba(255, 255, 255, 0.61);
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >search</span
                    >
                    <br />
                    <span
                      style="
                        color: #00ff00;
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >complex math</span
                    >
                    <span
                      style="
                        color: rgba(255, 255, 255, 0.61);
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >with wolfram action</span
                    >
                    <br />
                    <span
                      style="
                        color: rgba(255, 255, 255, 0.61);
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >image generation</span
                    >
                    <br />
                    <span
                      style="
                        color: #00ff00;
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >40 messages</span
                    >
                    <span
                      style="
                        color: rgba(255, 255, 255, 0.61);
                        font-size: 14px;
                        font-weight: 700;
                        text-transform: lowercase;
                        line-height: 30px;
                        word-wrap: break-word;
                      "
                      >per 3 hours</span
                    >
                  </td>
                </tr>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: white;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                  >what you can expect from aleria ai</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" valign="middle">
                <table
                  width="374"
                  border="0"
                  cellspacing="0"
                  cellpadding="0"
                  style="background-color: transparent; text-align: center"
                >
                  <tr>
                    <td align="center" valign="middle" width="187">
                      <table
                        width="177"
                        height="177"
                        border="0"
                        cellspacing="0"
                        cellpadding="0"
                        style="
                          background-color: rgba(255, 255, 255, 0.08);
                          border-radius: 16px;
                          text-align: center;
                          margin-bottom: 10px;
                        "
                      >
                        <tr>
                          <td align="center">
                            <img
                              alt=""
                              src="https://aleria.com/assets/move-diagonal.png"
                            />
                            <div
                              style="
                                color: white;
                                font-size: 12px;
                                font-weight: 700;
                                text-transform: lowercase;
                                line-height: 14.4px;
                                word-wrap: break-word;
                                margin-top: 5px;
                              "
                            >
                              efficient with data
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="center" valign="middle" width="187">
                      <table
                        width="177"
                        height="177"
                        border="0"
                        cellspacing="0"
                        cellpadding="0"
                        style="
                          background-color: rgba(255, 255, 255, 0.08);
                          border-radius: 16px;
                          text-align: center;
                          margin-bottom: 10px;
                        "
                      >
                        <tr>
                          <td align="center" style="padding: 10px">
                            <img
                              alt=""
                              src="https://aleria.com/assets/users.png"
                            />
                            <div
                              style="
                                color: white;
                                font-size: 12px;
                                font-weight: 700;
                                text-transform: lowercase;
                                line-height: 14.4px;
                                word-wrap: break-word;
                                margin-top: 5px;
                              "
                            >
                              invite and collaborate
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <tr>
                  <td align="center" valign="middle">
                    <table
                      width="374"
                      border="0"
                      cellspacing="0"
                      cellpadding="0"
                      style="background-color: transparent; text-align: center"
                    >
                      <tr>
                        <td align="center" valign="middle" width="187">
                          <table
                            width="177"
                            height="177"
                            border="0"
                            cellspacing="0"
                            cellpadding="0"
                            style="
                              background-color: rgba(255, 255, 255, 0.08);
                              border-radius: 16px;
                              text-align: center;
                            "
                          >
                            <tr>
                              <td
                                align="center"
                                style="padding: 10px; vertical-align: middle"
                              >
                                <img
                                  alt=""
                                  src="https://aleria.com/assets/folder.png"
                                />
                                <div
                                  style="
                                    color: white;
                                    font-size: 12px;
                                    font-weight: 700;
                                    text-transform: lowercase;
                                    line-height: 14.4px;
                                    word-wrap: break-word;
                                    margin-top: 5px;
                                  "
                                >
                                  secure by design
                                </div>
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td align="center" valign="middle" width="187">
                          <table
                            width="177"
                            height="177"
                            border="0"
                            cellspacing="0"
                            cellpadding="0"
                            style="
                              background-color: rgba(255, 255, 255, 0.08);
                              border-radius: 16px;
                              text-align: center;
                            "
                          >
                            <tr>
                              <td align="center" style="padding: 10px">
                                <img
                                  alt=""
                                  src="https://aleria.com/assets/database.png"
                                />
                                <div
                                  style="
                                    color: white;
                                    font-size: 12px;
                                    font-weight: 700;
                                    text-transform: lowercase;
                                    line-height: 14.4px;
                                    word-wrap: break-word;
                                    margin-top: 5px;
                                  "
                                >
                                  dataroom
                                </div>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 20px 0px 20px">
                    <div
                      style="
                        color: rgba(255, 255, 255, 0.4);
                        font-size: 11px;
                        font-weight: 400;
                        text-transform: lowercase;
                        line-height: 13.2px;
                        word-wrap: break-word;
                        padding: 10px 0px;
                      "
                    >
                    ${
                      source === "e&"
                        ? `thank you for choosing e&! your journey towards smarter, more efficient operations begins now.
                    <br/>
                    <br/>
                      for technical support, please contact us at
                      <a
                        href="mailto:support@Aleria.com"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >support@aleria.com</a
                      >.<br />
                      for billing support, call our toll-free number:
                      <a
                        href="tel:+8005800"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >800-5800</a
                      >.`
                        : `
                      for technical support, please contact us at
                      <a
                        href="mailto:support@Aleria.com"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >support@aleria.com</a
                      >.<br />`
                    }
                    </div>
                  </td>
                </tr>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
};

export const getProInvite = (email: string, link: string, source: string) => {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>welcome to aleria</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: black;
      color: white;
      font-family: Arial, sans-serif;
    "
  >
    <table
      width="100%"
      border="0"
      cellspacing="0"
      cellpadding="0"
      style="background-color: black"
    >
      <tr>
        <td align="center">
          <table
            width="393"
            border="0"
            cellspacing="0"
            cellpadding="0"
            style="background-color: black"
          >
            <tr>
              <td align="center" style="padding: 20px">
                <img
                  alt=""
                  src="https://aleria.com/assets/aleria_cube.png"
                  width="393"
                  height="340"
                />
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: #03ff00;
                    color: #fff;
                    text-align: center;
                    font-family: Arial;
                    font-size: 36px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 110%;
                    text-transform: lowercase;
                  "
                  >welcome to</span
                >
                <span
                  style="
                    color: #03ff00;
                    text-align: center;
                    font-family: Arial;
                    font-size: 36px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 110%;
                    text-transform: lowercase;
                  "
                  >aleria</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: white;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 21px;
                    word-wrap: break-word;
                    text-decoration: none;
                  "
                  >dear
                  <span style="color: #00ff00">${email}</span>
                  ,
                </span>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: white;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 22.4px;
                    word-wrap: break-word;
                  "
                  >welcome to aleria! we are glad to have you on board.</span>
                <br />
                <span
                  style="
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 22.4px;
                    word-wrap: break-word;
                  "
                  >aleria simplifies your work by processing data, performing
                  actions on your behalf, and enhancing collaboration.</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px">
                <span
                  style="
                    color: #03ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 21px;
                    word-wrap: break-word;
                  "
                  >let’s get you started with aleria</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px">
                <div
                  style="
                    background-color: #00ff00;
                    width: 330px;
                    height: 30px;
                    padding: 10px 16px;
                    align-content: center;
                    border-radius: 10px;
                  "
                >
                  <a
                    href="${link}"
                    style="
                      color: black;
                      text-decoration: none;
                      font-size: 14px;
                      font-weight: 700;
                      text-transform: lowercase;
                      line-height: 16px;
                      word-wrap: break-word;
                    "
                  >
                    complete onboarding →
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 50px 20px 0px 20px">
                <span
                  style="
                    color: #03ff00;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                  >aleria pro</span>
                <span
                  style="
                    color: white;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                >key features</span>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px 20px 20px 20px">
                <span
                  style="
                    color: rgba(255, 255, 255, 0.61);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >work with files and external links up to</span
                >
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >25 Gb</span
                >
                <br />
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >online</span
                >
                <span
                  style="
                    color: rgba(255, 255, 255, 0.61);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >search</span
                >
                <br />
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >complex math</span
                >
                <span
                  style="
                    color: rgba(255, 255, 255, 0.61);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >with wolfram action</span
                >
                <br />
                <span
                  style="
                    color: rgba(255, 255, 255, 0.61);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >image generation</span
                >
                <br />
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >40 messages per 1 hour</span
                >
                <br />
                <span
                  style="
                    color: rgba(255, 255, 255, 0.61);
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >automated</span
                >
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >workspaces</span
                >
                <br />
                <span
                  style="
                    color: #00ff00;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 30px;
                    word-wrap: break-word;
                  "
                  >rich grid tables and charts</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 30px 20px 20px 20px">
                <span
                  style="
                    color: white;
                    font-size: 32px;
                    font-weight: 700;
                    text-transform: lowercase;
                    line-height: 38.4px;
                    word-wrap: break-word;
                  "
                  >what you can expect from aleria ai</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" valign="middle">
                <table
                  width="374"
                  border="0"
                  cellspacing="0"
                  cellpadding="0"
                  style="background-color: transparent; text-align: center"
                >
                  <tr>
                    <td align="center" valign="middle" width="187">
                      <table
                        width="177"
                        height="177"
                        border="0"
                        cellspacing="0"
                        cellpadding="0"
                        style="
                          background-color: rgba(255, 255, 255, 0.08);
                          border-radius: 16px;
                          text-align: center;
                          margin-bottom: 10px;
                        "
                      >
                        <tr>
                          <td align="center">
                            <img
                              alt=""
                              src="https://aleria.com/assets/move-diagonal.png"
                            />
                            <div
                              style="
                                color: white;
                                font-size: 12px;
                                font-weight: 700;
                                text-transform: lowercase;
                                line-height: 14.4px;
                                word-wrap: break-word;
                                margin-top: 5px;
                              "
                            >
                              efficient with data
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="center" valign="middle" width="187">
                      <table
                        width="177"
                        height="177"
                        border="0"
                        cellspacing="0"
                        cellpadding="0"
                        style="
                          background-color: rgba(255, 255, 255, 0.08);
                          border-radius: 16px;
                          text-align: center;
                          margin-bottom: 10px;
                        "
                      >
                        <tr>
                          <td align="center" style="padding: 10px">
                            <img
                              alt=""
                              src="https://aleria.com/assets/users.png"
                            />
                            <div
                              style="
                                color: white;
                                font-size: 12px;
                                font-weight: 700;
                                text-transform: lowercase;
                                line-height: 14.4px;
                                word-wrap: break-word;
                                margin-top: 5px;
                              "
                            >
                              invite and collaborate
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <tr>
                  <td align="center" valign="middle">
                    <table
                      width="374"
                      border="0"
                      cellspacing="0"
                      cellpadding="0"
                      style="background-color: transparent; text-align: center"
                    >
                      <tr>
                        <td align="center" valign="middle" width="187">
                          <table
                            width="177"
                            height="177"
                            border="0"
                            cellspacing="0"
                            cellpadding="0"
                            style="
                              background-color: rgba(255, 255, 255, 0.08);
                              border-radius: 16px;
                              text-align: center;
                            "
                          >
                            <tr>
                              <td
                                align="center"
                                style="padding: 10px; vertical-align: middle"
                              >
                                <img
                                  alt=""
                                  src="https://aleria.com/assets/folder.png"
                                />
                                <div
                                  style="
                                    color: white;
                                    font-size: 12px;
                                    font-weight: 700;
                                    text-transform: lowercase;
                                    line-height: 14.4px;
                                    word-wrap: break-word;
                                    margin-top: 5px;
                                  "
                                >
                                  secure by design
                                </div>
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td align="center" valign="middle" width="187">
                          <table
                            width="177"
                            height="177"
                            border="0"
                            cellspacing="0"
                            cellpadding="0"
                            style="
                              background-color: rgba(255, 255, 255, 0.08);
                              border-radius: 16px;
                              text-align: center;
                            "
                          >
                            <tr>
                              <td align="center" style="padding: 10px">
                                <img
                                  alt=""
                                  src="https://aleria.com/assets/grid.png"
                                />
                                <div
                                  style="
                                    color: white;
                                    font-size: 12px;
                                    font-weight: 700;
                                    text-transform: lowercase;
                                    line-height: 14.4px;
                                    word-wrap: break-word;
                                    margin-top: 5px;
                                  "
                                >
                                  automated workspaces
                                </div>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 20px 0px 20px">
                    <div
                      style="
                        color: rgba(255, 255, 255, 0.4);
                        font-size: 11px;
                        font-weight: 400;
                        text-transform: lowercase;
                        line-height: 13.2px;
                        word-wrap: break-word;
                        padding: 10px 0px;
                      "
                    >
                    ${
                      source === "e&"
                        ? `thank you for choosing e&! your journey towards smarter, more efficient operations begins now.
                    <br/>
                    <br/>
                      for technical support, please contact us at
                      <a
                        href="mailto:support@Aleria.com"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >support@aleria.com</a
                      >.<br />
                      for billing support, call our toll-free number:
                      <a
                        href="tel:+8005800"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >800-5800</a
                      >.`
                        : `
                      for technical support, please contact us at
                      <a
                        href="mailto:support@Aleria.com"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >support@aleria.com</a
                      >.<br />`
                    }
                    </div>
                  </td>
                </tr>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
};

export const getJoinInvite = (team: string | null, link: string) => {
  return `
    <!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>welcome to aleria</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: black;
      color: white;
      font-family: Arial, sans-serif;
    "
  >
    <table
      width="100%"
      border="0"
      cellspacing="0"
      cellpadding="0"
      style="background-color: black"
    >
      <tr>
        <td align="center">
          <table
            width="393"
            border="0"
            cellspacing="0"
            cellpadding="0"
            style="background-color: black"
          >
            <tr>
              <td align="center" style="padding: 20px">
                <img
                  alt=""
                  src="https://aleria.com/assets/aleria_cube.png"
                  width="393"
                  height="340"
                />
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px">
                <span
                  style="
                    color: #03ff00;
                    color: #fff;
                    text-align: center;
                    font-family: Arial;
                    font-size: 40px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 110%;
                    text-transform: lowercase;
                  "
                  >hi there!</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 10px">
                <span
                  style="
                    color: #fff;
                    text-align: center;
                    font-family: Arial;
                    font-size: 16px;
                    font-style: normal;
                    font-weight: 700;
                    line-height: 160%; /* 22.4px */
                    text-transform: lowercase;
                  "
                  >you’ve been invited to join team
                  <span style="color: #00ff00">${team}</span>
                  in aleria, <br />
                  Let’s get you started</span
                >
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 40px 10px">
                <div
                  style="
                    background-color: #00ff00;
                    width: 330px;
                    height: 30px;
                    padding: 10px 16px;
                    align-content: center;
                    border-radius: 40px;
                  "
                >
                  <a
                    href="${link}"
                    style="
                      color: black;
                      text-decoration: none;
                      font-size: 14px;
                      font-weight: 700;
                      text-transform: lowercase;
                      line-height: 16px;
                      word-wrap: break-word;
                    "
                  >
                    join your team →
                  </a>
                </div>
              </td>
            </tr>

            <tr>
              <td align="center" valign="middle">
                <tr>
                  <td style="padding: 20px 20px 0px 20px">
                    <div
                      style="
                        color: rgba(255, 255, 255, 0.4);
                        font-size: 11px;
                        text-align: center;
                        font-weight: 400;
                        text-transform: lowercase;
                        line-height: 13.2px;
                        word-wrap: break-word;
                        padding: 10px 0px;
                      "
                    >
                      for technical support, please contact us at
                      <a
                        href="mailto:support@Aleria.com"
                        style="
                          color: rgba(255, 255, 255, 0.4);
                          text-decoration: underline;
                        "
                        >support@aleria.com</a
                      >.<br />
                    </div>
                  </td>
                </tr>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
};
