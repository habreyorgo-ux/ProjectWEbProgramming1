const paymentModel = require('../models/paymentModel');
const MembershipModel = require('../models/membershipModel');

class PaymentController {
  static async createPayment(req, res) {
    try {
      const { memberId, amount, paymentType, notes } = req.body;
      if (!memberId || !amount || !paymentType) {
        return res.status(400).json({ error: 'memberId, amount, and paymentType are required.' });
      }

      const activeMembership = await MembershipModel.findByMemberId(memberId);
      if (!activeMembership) {
        return res.status(400).json({ error: 'Member does not have an active membership.' });
      }

      const paymentId = await PaymentModel.createPayment(memberId, amount, paymentType, notes || null);
      return res.status(201).json({ message: 'Payment recorded successfully.', paymentId });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getPaymentsByMember(req, res) {
    try {
      const payments = await PaymentModel.getPaymentsByMember(req.params.memberId);
      return res.status(200).json(payments);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

module.exports = PaymentController;