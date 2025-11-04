import type { FC } from "hono/jsx";

import type { ManagementService } from "../services/management-service";
import { Layout } from "./layout";

export type DashboardData = Awaited<ReturnType<ManagementService["getDashboardData"]>>;

interface DashboardProps {
  data: DashboardData;
}

export const Dashboard: FC<DashboardProps> = ({ data }) => {
  const selectedUserId = data.selectedUserId ?? "";
  return (
    <Layout title="Misskey 投稿スケジューラ">
      <div class="row g-4">
        <div class="col-lg-4">
          <section class="card shadow-sm">
            <div class="card-header bg-primary text-white">ユーザー登録</div>
            <div class="card-body">
              <form method="post" action="/ui/users" class="vstack gap-3">
                <div>
                  <label class="form-label" for="user-name">
                    ユーザー名
                  </label>
                  <input class="form-control" id="user-name" name="name" required />
                </div>
                <button class="btn btn-primary" type="submit">
                  登録
                </button>
              </form>
            </div>
          </section>
        </div>
        <div class="col-lg-8">
          <section class="card shadow-sm">
            <div class="card-header bg-secondary text-white">登録済みユーザー</div>
            <div class="card-body">
              {data.users.length === 0 ? (
                <p class="text-muted">ユーザーが登録されていません。</p>
              ) : (
                <table class="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th scope="col">ユーザーID</th>
                      <th scope="col">名前</th>
                      <th scope="col">選択</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.map((user) => (
                      <tr key={user.id} class={user.id === selectedUserId ? "table-primary" : undefined}>
                        <td class="font-monospace">{user.id}</td>
                        <td>{user.name}</td>
                        <td>
                          <a class="btn btn-outline-primary btn-sm" href={`/?userId=${user.id}`}>
                            開く
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      </div>

      {selectedUserId ? (
        <div class="row g-4 mt-1">
          <div class="col-lg-6">
            <section class="card shadow-sm">
              <div class="card-header bg-success text-white">アカウント登録</div>
              <div class="card-body">
                <form method="post" action="/ui/accounts" class="vstack gap-3">
                  <input type="hidden" name="userId" value={selectedUserId} />
                  <div>
                    <label class="form-label" for="account-label">
                      表示名
                    </label>
                    <input class="form-control" id="account-label" name="label" required />
                  </div>
                  <div>
                    <label class="form-label" for="account-instance">
                      MisskeyインスタンスURL
                    </label>
                    <input
                      class="form-control"
                      id="account-instance"
                      name="instanceUrl"
                      type="url"
                      required
                    />
                  </div>
                  <div>
                    <label class="form-label" for="account-token">
                      アクセストークン
                    </label>
                    <input class="form-control" id="account-token" name="accessToken" required />
                  </div>
                  <button class="btn btn-success" type="submit">
                    登録
                  </button>
                </form>
              </div>
            </section>
          </div>
          <div class="col-lg-6">
            <section class="card shadow-sm">
              <div class="card-header bg-info text-white">投稿文言登録</div>
              <div class="card-body">
                <form method="post" action="/ui/messages" class="vstack gap-3">
                  <input type="hidden" name="userId" value={selectedUserId} />
                  <div>
                    <label class="form-label" for="message-content">
                      投稿内容
                    </label>
                    <textarea
                      class="form-control"
                      id="message-content"
                      name="content"
                      rows={4}
                      required
                    />
                  </div>
                  <button class="btn btn-info text-white" type="submit">
                    登録
                  </button>
                </form>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {selectedUserId ? (
        <div class="row g-4 mt-1">
          <div class="col-12">
            <section class="card shadow-sm">
              <div class="card-header bg-dark text-white">スケジュール登録</div>
              <div class="card-body">
                {data.accounts.length === 0 || data.messages.length === 0 ? (
                  <p class="text-muted">
                    スケジュールを作成するには、アカウントと投稿文言の両方を登録してください。
                  </p>
                ) : (
                  <form method="post" action="/ui/schedules" class="row g-3 align-items-end">
                    <input type="hidden" name="userId" value={selectedUserId} />
                    <div class="col-md-4">
                      <label class="form-label" for="schedule-account">
                        アカウント
                      </label>
                      <select class="form-select" id="schedule-account" name="accountId" required>
                        <option value="">選択してください</option>
                        {data.accounts.map((account) => (
                          <option key={account.id} value={account.id}>
                            {account.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label" for="schedule-message">
                        投稿文言
                      </label>
                      <select class="form-select" id="schedule-message" name="messageId" required>
                        <option value="">選択してください</option>
                        {data.messages.map((message) => (
                          <option key={message.id} value={message.id}>
                            {message.content.length > 32
                              ? `${message.content.slice(0, 32)}...`
                              : message.content}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div class="col-md-2">
                      <label class="form-label" for="schedule-interval">
                        間隔（秒）
                      </label>
                      <input
                        class="form-control"
                        id="schedule-interval"
                        name="intervalSeconds"
                        type="number"
                        min="60"
                        step="30"
                        required
                      />
                    </div>
                    <div class="col-md-2">
                      <label class="form-label" for="schedule-next">
                        初回実行日時
                      </label>
                      <input
                        class="form-control"
                        id="schedule-next"
                        name="nextRunAt"
                        type="datetime-local"
                        required
                      />
                    </div>
                    <div class="col-12 text-end">
                      <button class="btn btn-dark" type="submit">
                        スケジュール登録
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {selectedUserId ? (
        <div class="row g-4 mt-1">
          <div class="col-12">
            <section class="card shadow-sm">
              <div class="card-header bg-light">登録済みスケジュール</div>
              <div class="card-body">
                {data.schedules.length === 0 ? (
                  <p class="text-muted">スケジュールが登録されていません。</p>
                ) : (
                  <div class="table-responsive">
                    <table class="table table-striped align-middle">
                      <thead>
                        <tr>
                          <th scope="col">アカウント</th>
                          <th scope="col">投稿文言</th>
                          <th scope="col">間隔</th>
                          <th scope="col">次回実行</th>
                          <th scope="col">最終実行</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.schedules.map((schedule) => (
                          <tr key={schedule.id}>
                            <td>{schedule.accountLabel}</td>
                            <td>{schedule.messageContent}</td>
                            <td>{Math.round(schedule.intervalSeconds / 60)}分</td>
                            <td>{schedule.nextRunAt.toLocaleString("ja-JP")}</td>
                            <td>{schedule.lastRunAt ? schedule.lastRunAt.toLocaleString("ja-JP") : "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </Layout>
  );
};
