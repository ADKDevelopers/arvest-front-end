"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_PARTNER_WORKLOAD_LIMIT = void 0;
exports.isPartnerEligibleForDispatch = isPartnerEligibleForDispatch;
exports.getPartnerRemainingWorkload = getPartnerRemainingWorkload;
exports.DEFAULT_PARTNER_WORKLOAD_LIMIT = 5;
function isPartnerEligibleForDispatch(partner, maxWorkload = exports.DEFAULT_PARTNER_WORKLOAD_LIMIT) {
    return (partner.approvalStatus === 'Approved' &&
        partner.availability === 'Available' &&
        partner.currentAssignedOrders < maxWorkload);
}
function getPartnerRemainingWorkload(partner, maxWorkload = exports.DEFAULT_PARTNER_WORKLOAD_LIMIT) {
    return Math.max(0, maxWorkload - partner.currentAssignedOrders);
}
