//@ts-nocheck
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Text,
} from "@react-email/components";

interface EmailProps {
  email: string;
  link: string;
  plan: string;
}

export const Email = ({ email, link, plan }: EmailProps) => (
  <Html>
    <Head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>welcome to aleria</title>
    </Head>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          welcome to <span style={{ color: "#00ff00" }}>aleria</span>
        </Heading>
        <Text style={text}>
          aleria is ai powered operating system for business
        </Text>
        <Text style={text}>designed to solve complex business tasks</Text>
        <Img
          alt=""
          src="https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.pexels.com%2Fsearch%2Fcat%2F&psig=AOvVaw1zFgGxhpZtMWcjqBzrGIQ0&ust=1738248515531000&source=images&cd=vfe&opi=89978449&ved=0CBEQjRxqFwoTCJizrbyWm4sDFQAAAAAdAAAAABAE"
          width="393"
          height="144"
        />
        <Text style={text}>dear {email},</Text>
        <Text style={text}>
          welcome to aleria! we are glad to have you on board.
        </Text>
        <Text style={text}>
          aleria simplifies your work by processing data, performing actions on
          your behalf, and enhancing collaboration.
        </Text>
        <Text style={text}>let’s get you started with aleria</Text>
        <Button style={button}>
          <Link href={link} style={styledLink}>
            complete onboarding →
          </Link>
        </Button>
        <Heading style={h1}>aleria lite key features</Heading>

        <Text style={secondary}>
          work with files and URLs up to{" "}
          <span style={{ color: "#00ff00" }}>5 Gb</span>
        </Text>
        <Text style={secondary}>
          <span style={{ color: "#00ff00" }}>online</span> search
        </Text>

        <Text style={secondary}>
          <span style={{ color: "#00ff00" }}>complex math</span> with wolfram
          action
        </Text>

        <Text style={secondary}>image generation</Text>

        <Text style={secondary}>
          <span style={{ color: "#00ff00" }}>40 messages</span> per 3 hours
        </Text>

        <Heading style={h1}>what you can expect from aleria ai</Heading>

        <Container style={flexRow}>
          <Container style={flex}>
            <Img
              alt=""
              alt=""
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAEpSURBVHgB7dfNDcIwDAXg1wISx47ACLAJbMAIbABMwgiMUDaADcoGDIDAOKgHWpz+IFL7kCdFkVqr+hTiiAAxMTE6GRFyHtR1pISt9J0EATIhzJ/AGT3zSL49QYAuvCpHnuae11k5KpGAgycjZGPCWfqZoR0P7mYCKOF4r655LtSBPpx7pw5swpkAum724aAN5MP30IRTBQq4jVSnAqzjeA/ufLWDA/vgSmBe1hYInb64dwgzrl3ynCFkfsINlcFx7nB1yz7l5W+rVVm5j87KYQ1XAqmts1T3XBtQvSGagCa61Qc0c5RIQHfrMnPO1YGmcHWgORyqQDKHc7GEEy/K0n8zfnCF/yMXvnSvECCdgW1JgcU9wQV/Tio9ZPUePcL1pxC4mJiYDnkBWyGBGfhf8I0AAAAASUVORK5CYII="
              width="40"
              height="40"
            />
            <Text style={text}>efficient with data</Text>
          </Container>
          <Container style={flex}>
            <Img
              alt=""
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAKNSURBVHgB7VjRbdswEH10HCB/1QjuBE028AbNBnE3yAZJJ2g6QewJ3E5gd4JmA2uDCEU/AsQO+06ibEohLYpSWhTQAw6m5RP5eDw+Hg0MGDDgKFQb57HGVANXtGmtk5Qfi53CHP8KI42bEw3dYJszjQl6RFAEhRwdb83XjO01LSt/fykiOpE2o/vwonDh6udU45y+5/t+6fus8IAukIjYEYInQlz+W8tv5uhj5Yn6PftMEAt2cFl2JjnY4PtofL/Vnm8aUmOFWNiRafKlz3wfaTgneCfRFJPl5rNl0+RHeGMoK+e2CtdPCqmY5N4O+OTy+6sEj0IdNhqXx5mH7Qg2J/O7YtzDwF3RSFAXIpzjFNXd6UC5THuCFbK1CUoeOv1aoSYzPiGuCfmsfC7JX5EUg4RkbelBF4GvaZhIxiwx0TAElse00vH+ypKkCvE4FFFs0rLcuGzXjvcTRviny38sGthFqFuQfHSSsyCRJ6GlkKLvfZPwR8EMUlkyEWD0XCT8N2hVD7aFbKQnNOfXGSUmU/1pZxC4Kb6EbCq7YAiuJZNi192MAnduj/aqqlEucr+BlfYc3i2R0j4H+E1pV9Lg0XZhF7Hjuucv5NXz/shie4GIY4iVc0abIyS3WD+eGIKGrL/KthR+04+AhsEat3KqVCJo7gw5KYb6666nnSX9mtugb8ITHH77AR9B+0Kj0fEyYyA78xl58oesRsoidg0fQcm9sq7f9kRwW5RoJbnU58exv9P3jo3US9AGxVNEtvMSc8IfTDNjyrxHF/hqt1iYi9GhaonAKx2UssiSmRS1nGiBCay/SOr6Fo8WtV+oydUVkVA+krx/XDJ/PmrEl1GM2prvL3jdXGPAgAFvgz9PwQg0FQaPewAAAABJRU5ErkJggg=="
              width="40"
              height="40"
            />
            <Text style={text}>invite and collaborate</Text>
          </Container>
        </Container>

        <Container style={flexRow}>
          <Container style={flex}>
            <Img
              alt=""
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAG7SURBVHgB7ZjdUQIxFIVP+JnxzS2BDrQDtwPsADrQDsQO7EBKsAPpQKwArQB8c0YknmCAECFLEhZWzcfc2c2Sn7OXJOReIPHHEUUVGhI5L20JZAUdvTaA/rvACw6BElaXGNGkj9UkblA2ahBfYZbIa5TFiUTLHIye7KlnRe1Yt0sb63ZjSPeUCMb8Wfk592zbNV7uEvtGz7ul5+ALvRbVfpMmq5wvbqZckfBFYEKRE95lXPUdCr3YXhVD1nn+FB7jsMO+fvsnBKI857mo1JTqbu1vy/MJApkK9ChSebDtqJZhta+2aPdc+dlM4A4uDA8+omy4M9je1n8KFRGoaXKnMET+GLeGI/MhMOSCudXF3Pbi0QUquGMs5x7Fru29lRA4357wfciYAWfmV9UQ6CAJjCUJjCUJjCUJjCUJjOV3CpQoDjMPRc0qDPVtq7S4dgM67lY2T6FgXdMKuRKogpXysgMWPA9eGcWBs7I6di+O4E3PwD0EjtMxI7zCBmbwvkgG7ZL68EX1aeeAsOs4KvkTkzwKsaYjNt6Iyq3UA9JvATZyhZuFCUwllJVy2in2CBfkGy8PDPQHSPxnvgCNR2y0vLsxywAAAABJRU5ErkJggg=="
              width="40"
              height="40"
            />
            <Text style={text}>secure by design</Text>
          </Container>
          <Container style={flex}>
            <Img
              alt=""
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAK3SURBVHgB7VjtbdswED2pMZB/9QbRBvEG0QbpBnUnSDaIM0HTCdxu0E4QZ4KqE1iZwEqBAgHihn2PomKapirRioIE0AMO1Ad5PB1P93gUGdANkQRirGT8RyR5FJko3Mb6kRzVKL9FvwJtjn75QySZBKKVgQdKUjSnmCzFgIl0AD4mg7ELXP5YR7rdz0B66rfIGTqc89Z5neM5vXELKTBpXqM8MWPp4UTtfhzHLUYil/eRX4cX75R8hKwgigIPXkNm2pNqx9ggUIfR9bPSD1lCpq0UsKNjWCo9YaRkgnm+WoZ+aBxkvobGzeSFwLkqTzZ2rr6m61KG4FBJ8jRvE6qOMWKEA6Vn8Ge047FxgBUPVfDO+zCUOuGEC/tnDDXQDl7tUXzpZwYyg1sCQC+ZZZxSR2zi3P4Z6wyMfAay/RvhHZWK/llOZTcXsiPzYW49qq7HpV1la/KhCzLMN7TfmbC35m1toAWmG9IbWOBE/Em3CTq5Q8cNdGQui3Q20Acu29ryjtpc0ztasAJFG5ZoPW/rYH1m1M0byyvHYGBXvF0D+9zFuAhiqr32aB0AVjmz6a5xgMPF2lAoOQ+lt/+Bunw8HER1wCfIhWzTVA7JMOiXKtviAM8O0SIrF7Ye8u89mnXJOklUtsd4lco2bVLnJWTOm+BEzVg0G4elx7v7ygp6r+w432+z4IBL81h6g8t9XDrqqTByNxP0aEV5Gfrd0esokBY+6huori8MBnbFYGBX+AzM9Qulk/TLGLGZK2/szKrNSqjz56Q4F4YErq35pq0GmvOZpVNyzrrucEyRnhoetg1bjWqMq8/am5JTV3HbrzQPVyXnXcPx23tlqkBP+UmW+QK+vhKHyy0dzTCe48nTiep4gGnOFW/E1MMt+oej4mR6Ji4L8yNfP7U5Ai5YCz/Q0zWeGtAX/gHPp8FJdm2uYgAAAABJRU5ErkJggg=="
              width="40"
              height="40"
            />
            <Text style={text}>dataroom</Text>
          </Container>
        </Container>

        <Text style={footer}>
          for technical support, please contact us at{" "}
          <Link style={styledLink} href="mailto:support@Aleria.com">
            support@aleria.com
          </Link>
        </Text>
      </Container>
    </Body>
  </Html>
);

const main = {
  backgroundColor: "#000000",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
};

const flexRow = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const flex = {
  display: "flex",
  flexDirection: "column",
  backgroundColor: "rgba(255, 255, 255, 0.08);",
  width: "177px",
  height: "177px",
  borderRadius: "16px",
  justifyContent: "center",
  alignItems: "center",
  gap: "8px",
};

const container = {
  margin: "auto",
  padding: "96px 20px 64px",
};

const h1 = {
  textAlign: "center",
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "40px",
  margin: "0 0 20px",
};

const button = {
  display: "flex",
  width: "361px",
  height: "50px",
  padding: "10px 16px",
  justifyContent: "center",
  alignTtems: "center",
  flexShrink: "0",
  borderRadius: "10px",
  backgroundColor: "#ffffff",
  background: "#ffffff",
};

const styledLink = {
  color: "rgba(255, 255, 255, 0.40)",
  textDecoration: "none",
};

const text = {
  color: "#FFF",
  textAlign: "center",
  fontFamily: "Arial",
  fontSize: "14px",
  fontStyle: "normal",
  fontWeight: "700",
  lineHeight: "160%",
};

const secondary = {
  textAlign: "center",
  color: "rgba(255, 255, 255, 0.61)",
  fontSize: "14px",
  fontWeight: "700",
  lineHeight: "30px",
  wordWrap: "break-word",
};

const footer = {
  color: "rgba(255, 255, 255, 0.40)",
  fontFamily: "Arial",
  fontSize: "12px",
  fontStyle: "normal",
  fontWeight: "400",
  lineHeight: "120%",
};
