

const Staff = () => {

    return (
        <div>
                    {/* Add Staff Button */}
                    <div className="mb-8">
                      <button
                        onClick={() => setShowAddStaffForm(!showAddStaffForm)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                      >
                        <FaPlus /> Add New Staff
                      </button>
                    </div>
        
                    {/* Add Staff Form */}
                    {showAddStaffForm && (
                      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Add New Staff Member</h2>
                        {generatedStaffId ? (
                          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4">
                            <p className="text-sm font-semibold text-green-700 mb-2">✓ Staff Created Successfully!</p>
                            <div className="flex items-center justify-between bg-white p-3 rounded border border-green-200">
                              <div>
                                <p className="text-xs text-gray-600">Staff ID</p>
                                <p className="text-lg font-mono font-bold text-green-700">{generatedStaffId}</p>
                              </div>
                              <button
                                onClick={() => handleCopyStaffId(generatedStaffId)}
                                className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer"
                              >
                                <FaCopy /> Copy ID
                              </button>
                            </div>
                            <p className="text-xs text-gray-600 mt-3">Auto-generated IDs: SK for Shopkeepers, DR for Drivers</p>
                          </div>
                        ) : (
                          <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={staffFormData.name}
                              onChange={(e) => setStaffFormData({ ...staffFormData, name: e.target.value })}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                              required
                            />
                            <select
                              value={staffFormData.role}
                              onChange={(e) => setStaffFormData({ ...staffFormData, role: e.target.value })}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                              required
                            >
                              <option value="shopkeeper">Shopkeeper</option>
                              <option value="driver">Driver</option>
                            </select>
                            <input
                              type="password"
                              placeholder="Password"
                              value={staffFormData.password}
                              onChange={(e) => setStaffFormData({ ...staffFormData, password: e.target.value })}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                              required
                            />
                            {staffFormData.role === 'shopkeeper' && (
                              <select
                                value={staffFormData.shopId}
                                onChange={(e) => setStaffFormData({ ...staffFormData, shopId: e.target.value })}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                              >
                                <option value="">Assign Shop (Optional)</option>
                                {shops.map((shop) => (
                                  <option key={shop._id} value={shop._id}>
                                    {shop.name}
                                  </option>
                                ))}
                              </select>
                            )}
        
                            {staffFormData.role === 'driver' && (
                              <input
                                type="tel"
                                placeholder="Mobile Number"
                                value={staffFormData.phone}
                                onChange={(e) => setStaffFormData({ ...staffFormData, phone: e.target.value })}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary sm:col-span-2"
                                required
                              />
                            )}  
        
                            <button
                              type="submit"
                              className="col-span-1 sm:col-span-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                            >
                              Create Staff & Generate ID
                            </button>
                          </form>
                        )}
                      </div>
                    )}
        
                    {/* Staff List */}
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                      <div className="p-6 border-b">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                          <FaUsers /> All Staff Members
                        </h2>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Name</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Staff ID</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Role</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Assigned Shop</th>
                              <th className="px-4 py-3 text-left font-semibold text-gray-700">Mobile No.</th>
                              <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {staff.length > 0 ? (
                              staff.map((member) => (
                                <tr key={member._id} className="hover:bg-gray-50 transition">
                                  <td className="px-4 py-3 font-medium text-gray-900">{member.name}</td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono text-gray-700">
                                        {member.staffId}
                                      </code>
                                      <button
                                        onClick={() => handleCopyStaffId(member.staffId)}
                                        className="text-gray-500 hover:text-primary transition cursor-pointer"
                                        title="Copy Staff ID"
                                      >
                                        <FaCopy className="text-xs" />
                                      </button>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                      member.role === 'shopkeeper'
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-purple-100 text-purple-700'
                                    }`}>
                                      {member.role === 'shopkeeper' ? 'Shopkeeper' : 'Driver'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-gray-600">
                                    {member.shopId ? member.shopId.name : '-'}
                                  </td>
        
                                  <td className="px-4 py-3 text-gray-600">
                                    {member.shopId ? member.shopId.phone : member.phone || '-'}
                                  </td>
        
                                  {/* Delete staff member button  */}
                                  <td className="px-4 py-3 text-center">
                                    <button
                                      onClick={() => handleDeleteStaff(member._id)}
                                      className="flex items-center justify-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                                      title="Delete Staff"
                                    >
                                      <FaTrash className="text-xs" /> Delete
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="5" className="px-4 py-4 text-center text-gray-500">
                                  No staff members found
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
    )
}

export default Staff;