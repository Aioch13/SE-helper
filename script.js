// Helper function to format numbers with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Function to update the total material and mark cost display
function updateCosts() {
    const materialCostPerUnit = parseFloat(document.getElementById('materialCostPerUnit').value) || 0;
    const materialQuantity = parseFloat(document.getElementById('materialQuantity').value) || 0;
    const markCostPerUnit = parseFloat(document.getElementById('markCostPerUnit').value) || 0;
    const markQuantity = parseFloat(document.getElementById('markQuantity').value) || 0;

    const totalMaterialCost = materialCostPerUnit * materialQuantity;
    const totalMarkCost = markCostPerUnit * markQuantity;

    document.getElementById('materialTotalCost').textContent = `Total Material Cost: ${formatNumber(totalMaterialCost)} Crystals`;
    document.getElementById('markTotalCost').textContent = `Total Blessing Mark Cost: ${formatNumber(totalMarkCost)} Crystals`;
}

// Attach event listeners to input fields to update costs dynamically
document.addEventListener('DOMContentLoaded', () => {
    const inputs = [
        'materialCostPerUnit', 'materialQuantity',
        'markCostPerUnit', 'markQuantity'
    ];
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updateCosts);
        }
    });
    // Initial cost update on load
    updateCosts();
});

function calculateUpgrade() {
    // 1. Get all user inputs
    const baseSuccessRate = parseFloat(document.getElementById('baseSuccessRate').value) / 100 || 0;
    const materialCostPerUnit = parseFloat(document.getElementById('materialCostPerUnit').value) || 0;
    const materialQuantity = parseFloat(document.getElementById('materialQuantity').value) || 0;
    const markCostPerUnit = parseFloat(document.getElementById('markCostPerUnit').value) || 0;
    const markQuantity = parseFloat(document.getElementById('markQuantity').value) || 0;
    const markSuccessBonus = parseFloat(document.getElementById('markSuccessBonus').value) / 100 || 0;
    const failureBonus = parseFloat(document.getElementById('failureBonus').value) / 100 || 0;
    const vip3Active = document.getElementById('vip3Active').checked;

    // Constants
    const VIP_BONUS = vip3Active ? 0.05 : 0; // Assuming VIP 3 gives +5% (0.05) as a common community value

    // 2. Calculate Costs
    const totalMaterialCost = materialCostPerUnit * materialQuantity;
    const totalMarkCost = markCostPerUnit * markQuantity;

    // 3. Calculate Success Rates
    // Rate without Blessing Mark
    const rateNoMark = Math.min(1, baseSuccessRate + failureBonus + VIP_BONUS);

    // Rate with Blessing Mark
    const rateWithMark = Math.min(1, baseSuccessRate + failureBonus + VIP_BONUS + markSuccessBonus);

    // 4. Calculate Expected Cost per Success (ECPS)
    // ECPS = Total Cost / Success Rate (This is the core economic comparison)

    // Expected Cost per Success (ECPS) without Marks
    // Cost = Material Cost
    const ecpsNoMark = totalMaterialCost / rateNoMark;

    // Expected Cost per Success (ECPS) with Marks
    // Cost = Material Cost + Mark Cost
    const ecpsWithMark = (totalMaterialCost + totalMarkCost) / rateWithMark;

    // 5. Determine Recommendation
    let recommendation = "";
    let analysis = "";
    let isWorth = false;

    if (rateNoMark >= 1) {
        recommendation = "Success is Guaranteed (No Marks Needed)";
        analysis = `Your base rate (${(baseSuccessRate * 100).toFixed(1)}%) + bonuses already reach 100% or more. Do not use Blessing Marks. Total attempt cost: ${formatNumber(totalMaterialCost)} Crystals.`;
        isWorth = true; // Technically worth it, but marks are not needed.
    } else if (ecpsWithMark < ecpsNoMark) {
        recommendation = "Recommended - Use Blessing Marks";
        analysis = `The **Expected Cost per Success (ECPS)** is lower when using Blessing Marks.
        <ul>
            <li>**ECPS with Marks:** ${formatNumber(Math.round(ecpsWithMark))} Crystals (Success Rate: ${(rateWithMark * 100).toFixed(1)}%)</li>
            <li>**ECPS without Marks:** ${formatNumber(Math.round(ecpsNoMark))} Crystals (Success Rate: ${(rateNoMark * 100).toFixed(1)}%)</li>
        </ul>
        Using Marks is the more cost-efficient approach for a guaranteed success over time.`;
        isWorth = true;
    } else {
        recommendation = "Not Recommended - Do Not Use Blessing Marks";
        analysis = `The **Expected Cost per Success (ECPS)** is higher when using Blessing Marks.
        <ul>
            <li>**ECPS with Marks:** ${formatNumber(Math.round(ecpsWithMark))} Crystals (Success Rate: ${(rateWithMark * 100).toFixed(1)}%)</li>
            <li>**ECPS without Marks:** ${formatNumber(Math.round(ecpsNoMark))} Crystals (Success Rate: ${(rateNoMark * 100).toFixed(1)}%)</li>
        </ul>
        The cost of the Blessing Marks does not justify the increase in success rate. It is more economical to sell the Marks and attempt the upgrade without them.`;
        isWorth = false;
    }

    // 6. Display Result
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <h2>${recommendation}</h2>
        <p>${analysis}</p>
        <p><strong>Cost of Marks:</strong> ${formatNumber(totalMarkCost)} Crystals</p>
        <p><strong>Success Rate Increase:</strong> +${(markSuccessBonus * 100).toFixed(1)}%</p>
    `;
    resultDiv.className = isWorth ? 'recommendation-worth' : 'recommendation-not-worth';

    // Special case for guaranteed success
    if (rateNoMark >= 1) {
        resultDiv.className = 'recommendation-worth';
    }
}
