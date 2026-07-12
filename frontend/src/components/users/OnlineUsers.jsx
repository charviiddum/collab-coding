//C:\projects\Collab\frontend\src\components\users\OnlineUsers.jsx
const OnlineUsers = ({ users }) => {
  return (
    <div className="bg-gray-800 h-full p-4 border-l border-gray-700 overflow-y-auto">
      <h2 className="text-white text-lg font-semibold mb-4">
        Online Users
      </h2>

      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.userId}
            className="flex items-center gap-3"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: user.color }}
            />

            <span className="text-gray-200">
              {user.username}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OnlineUsers;