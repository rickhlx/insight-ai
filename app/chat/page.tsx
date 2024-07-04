export default function Page() {
  return (
    <div className="chat">
      <div className="chat-title">
        <h1>King Solomon</h1>
        <h2>@thewiseking</h2>
        <figure className="avatar">
          <img src="solomon.png" />
        </figure>
      </div>
      <div className="messages">
        <div className="messages-content"></div>
      </div>
      <div className="message-box">
        <textarea
          className="message-input"
          placeholder="Type message..."
        ></textarea>
        <button type="submit" className="message-submit">
          Send
        </button>
      </div>
    </div>
  );
}
