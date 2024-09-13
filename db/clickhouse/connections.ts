// replacing public clickhouse url to internal docker host
export function getPrivateConnectionString(publicURL: string) {
  const base = new URL(process.env.CLICKHOUSE_URL!);
  const destination = new URL(publicURL);

  destination.host = base.host;
  destination.port = base.port;
  destination.protocol = base.protocol;

  return destination.toString();
}

export function getPublicConnectionString(
  user: string,
  password: string,
  database: string,
) {
  const connection = new URL(process.env.CLICKHOUSE_PUBLIC_URL!);

  connection.username = user;
  connection.password = password;
  connection.pathname = database;

  return connection.toString();
}
